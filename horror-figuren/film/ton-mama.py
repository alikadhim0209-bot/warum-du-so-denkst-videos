"""Ton fuer "Mama, warum siehst du so aus". Alle Klaenge stammen aus ElevenLabs oder vom Nutzer, nichts wird selbst erzeugt, nur bearbeitet (Hall, Filter, Blenden, Tonhoehe).
  KLAENGE=<ordner[:ordner2]> NUTZER=<ordner> python3 ton-mama.py <build>  -> roh.wav     (KLAENGE: Sammlung klaenge/ und der Ordner mit den acht neuen mama_*.ogg)
Liest aus <build>: plan.json (Zeilen und "E" = Ereigniszeiten aus mama-ereignisse.py, sonst mama-ereignisse.json neben diesem Skript), spur_<figur>.wav (plan-mama.py).
plan.json["ton"] darf einzelne Ereignisse ueberschreiben, dazu GALOPP = [Sekunden] fuer jeden Aufsatz des Doppelwesens (r.auftritt aus wesen-mama.js); ohne Angabe wird der Takt aus dem Gang geschaetzt.
Leitgedanke: Mamas Summen. Es verstummt, und der Film bleibt danach leer; erst auf der letzten Zeile kommt es wieder. Zwischen den Ereignissen ist es still, kein Dauerrauschen."""
import json, sys, os, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from schreckton import schlag as schreckschlag
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; F4 = np.float32; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR)
EV = {**(P.get('E') or json.load(open(H + '/mama-ereignisse.json'))), **P.get('ton', {})}; KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge:/home/user/klaenge-mama').split(':'); ND = os.environ.get('NUTZER', KD[0] + '-nutzer')
def e(n, i=0, d=0.): v = EV[n]; return float(v[i] if isinstance(v, list) else v) + d
def alle(n): v = EV[n]; return [float(x) for x in (v if isinstance(v, list) else [v])]
za = lambda k: Z[k]['a']; zb = lambda k: Z[k]['b']
# ---------------------------------------------------------------- Werkzeug
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def raute(x, ein=.004, aus=.03):
    x = np.array(x, F4); a, b = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
ANFANG = {'schritt_kies_2': 2.28, 'schaufel_erde_4': 1.39, 'lichtschalter_4': .38}   # hier liegt der eigentliche Klang erst spaeter in der Aufnahme
_k = {}; BENUTZT = set(); RUHIG = {'summen': (-24, .02), 'pfanne': (-23, .12)}   # Schwelle dB unter Spitze 1, Rest
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    """Aufnahme, einkanalig, Spitze 1, Ausschnitt in Sekunden"""
    if name not in _k:
        p = next((f'{d}/{n}{x}' for d in KD for n in (name, 'klassentreffen_' + name, 'mama_' + name) for x in ('.ogg', '.mp3') if os.path.exists(f'{d}/{n}{x}')), None)
        if not p: raise SystemExit('Klang fehlt: ' + name)
        x, s = sf.read(p, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x; BENUTZT.add(os.path.basename(p)[:-4])
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        x = x/np.abs(x).max()
        if name in RUHIG:   # leise aufgenommen: Grundrauschen zwischen den Toenen sanft wegnehmen, sonst hebt das Angleichen es mit an
            sch, tief = RUHIG[name]; n = 960; m = len(x)//n; h = np.sqrt((x[:m*n].reshape(m, n)**2).mean(1)); h = np.maximum(np.maximum(h, np.r_[h[1:], 0]), np.r_[0, h[:-1]]); g = np.clip(h/10**(sch/20), tief, 1)**1.5; g = np.convolve(np.pad(g, 2, 'edge'), np.ones(5)/5, 'valid'); x = x*np.interp(np.arange(len(x)), np.arange(m)*n + n/2, g).astype(F4)
        _k[name] = x
    if von < .05 and name in ANFANG: von += ANFANG[name]; bis = bis and bis + ANFANG[name]
    x = _k[name][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi) if lo or hi else x, ein, aus)
RAUM = {'haus': (.9, 3600, .20), 'zimmer': (.45, 4200, .12), 'schrank': (.16, 2600, .10), 'draussen': (.7, 2600, .06), 'auto': (.12, 3400, .10), 'bruecke': (1.5, 2400, .10)}; _r = {}   # Nachklang s, Helligkeit, Anteil
ORT = {**{b: 'haus' for b in 'KUECHE FLUR TREPPE BLICK_KUECHE HANDY1 HANDY2 HANDY3 RUECKEN_NAH PFANNE UMDREHEN GESICHT RENNEN_FLUR'.split()}, **{b: 'zimmer' for b in 'ZIMMERTUER SCHRANK SCHRANK_ZU FINGER HERAUS ZURUECK ZWEITE STARREN FENSTER'.split()}, **{b: 'schrank' for b in 'IM_SCHRANK LAMELLEN_INNEN HALS'.split()},
       **{b: 'auto' for b in 'HECK HECK_SPRUNG WAGEN_INNEN DECKE KRALLEN FUNK FAHRERSITZ LOSFAHREN FUNKGERAET FAHREN LENKRAD WALD_NEBEN'.split()}, **{b: 'bruecke' for b in 'BRUECKE_WEIT BRUECKE_STEHT GEISEL AUSSTEIGEN POLIZEI_BRUECKE DROEHNEN UMARMUNG KOMMT_ZU_DIR GEPACKT FEUER FEUER_STILL TRAEGER FLUSS SCHLUSS'.split()}}
wo = lambda t: ORT.get(next((b['bild'] for b in reversed(P['bilder']) if b['a'] <= t + .01), ''), 'draussen')
def fahne(ort, seite):
    if (ort, seite) not in _r:
        d, hell, _ = RAUM[ort]; g = np.random.default_rng(len(_r) + 20); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 160, hell); h[:int(.006*SR)] = 0
        for q in range(4): i = int((.008 + .008*q + .003*seite + g.random()*.005)*SR); h[i] += 5*.7**q
        _r[ort, seite] = (h/np.sqrt((h**2).sum())).astype(F4)
    return _r[ort, seite]
def leg(ziel, t, x, g=1, pan=0, ort=None, nass=1):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414
    if ort and nass: w = RAUM[ort][2]*nass; y = np.stack([oaconvolve(x, fahne(ort, s))*w*(1 - .4*abs(pan)) for s in (0, 1)], 1); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    else: y = np.stack([x*l, x*r], 1)
    i = int(t*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
hoch = lambda k: np.interp(np.arange(N), np.arange(len(k))*480, k).astype(F4)
def kurve(pts): p = sorted(pts); return np.interp(np.arange(0, N, 480)/SR, [q[0] for q in p], [q[1] for q in p])
rms = lambda x: np.sqrt((x**2).mean() + 1e-12); nl = lambda x: 20*np.log10(rms(x) + 1e-9)
def ton_hoehe(x, halb):   # Tonhoehe in Halbtoenen, Laenge bleibt
    f = 2**(halb/12); y = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR*f)},aresample={SR},atempo={1/f:.5f}', '-f', 'f32le', '-'], input=x.astype(F4).tobytes(), capture_output=True, check=True).stdout
    y = np.frombuffer(y, F4); return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
st, fx, mus, sum_, sch, hz = (np.zeros((N, 2), F4) for _ in range(6))   # sch = Schreckmomente (eigene Datei), hz = Herzrasen und Atem des Kindes
# sum_ = Mamas Summen, eigene Spur: gehoert zur Handlung und bleibt unter den Saetzen hoerbar
# ---------------------------------------------------------------- Stimmen
SPUR = {w: sf.read(f'{B}/spur_{w}.wav', dtype='float32')[0] for w in {z['wer'] for z in Z.values()}}; HOER = 'NOTRUF_HANDY HANDY_GRAS'.split()
_a, _b, _d = int(271.42*SR), int(273.85*SR), int(.13*SR); SPUR['e'] = SPUR['e'].copy(); SPUR['e'][_a + _d:_b] = SPUR['e'][_a:_b - _d].copy(); SPUR['e'][_a:_a + _d] = 0   # Satz e53 0,13 s spaeter: im schnelleren Teil 2 bleibt es vor den Krallen lang genug still
_a, _b, _d = int(266.8*SR), int(271.40*SR), int(.08*SR); SPUR['e'][_a:_b - _d] = SPUR['e'][_a + _d:_b].copy(); SPUR['e'][_b - _d:_b] = 0   # Satz e52 0,08 s frueher, aus demselben Grund
def schmal(x, lo, hi, d=2.2): y = filt(x/np.abs(x).max(), lo, hi, 3); y = np.tanh(y*d)/d; return y*rms(x)/rms(y)*.92
for k, z in Z.items():
    w, bild = z['wer'], z['bild']; x = raute(SPUR[w][int(max(0, z['a'] - .04)*SR):int((z['b'] + .06)*SR)], .008, .04); ort = ORT.get(bild, 'draussen'); g, nass, pan = 1., 1., 0.
    if w == 'e': ort = None                                                   # Erzaehler immer trocken und nah
    if w == 'kind': nass = .5
    if w == 'notruf': x = schmal(x, 380, 3100) if bild in HOER else schmal(x, 320, 2900, 3.2); nass = .3; pan = .12 if bild in HOER else .2
    if w == 'cop3' and bild == 'FUNKGERAET': x = schmal(x, 320, 2900, 3.2); nass = .3; pan = .2
    if w == 'wesen':
        if bild in ('BLICK_KUECHE', 'UMDREHEN'): nass = 1.7; x = filt(x, 110, 6500)                                      # von unten aus der Kueche
        if bild == 'ZIMMERTUER': y = filt(x, 90, 900)*1.0 + filt(x, 900, 3200)*.42; x = y*rms(x)/rms(y)*.9; nass = 1.2     # hinter der Tuer
        if bild == 'SCHRANK_ZU': y = filt(x, 100, 1500) + filt(x, 1500, 5000)*.45; x = y*rms(x)/rms(y)*.95
        if z['a'] > 215: a, b = ton_hoehe(x, -2.6), ton_hoehe(x, .9); v = int(.034*SR); y = a*.80 + np.pad(b, (v, 0))[:len(x)]*.62; x = y*rms(x)/rms(y)   # Doppelwesen: dieselbe Aufnahme in zwei Tonhoehen, leicht versetzt
    if w == 'mama' and k in ('mama3', 'mama4'): q = .25 if k == 'mama3' else .5; y = x + np.pad(ton_hoehe(x, -3.2), (int(.02*SR), 0))[:len(x)]*q; x = y*rms(x)/rms(y)   # die Stimme bricht
    if w in ('cop1',) and bild in ('UNTER_AUTO', 'KRIECHT', 'RAUSKRIECHEN'): x = filt(x, 140, 4200); nass = 2.2
    if w in ('cop3', 'cop4') and ort == 'bruecke': nass = 1.4; pan = -.15 if w == 'cop3' else .18
    leg(st, z['a'] - .04, x, g, pan, ort, nass)
h = st.mean(1)[::48]**2; n5 = np.hanning(121); h = np.sqrt(np.convolve(h, n5/n5.sum(), 'same')); duck = 1 - np.clip(h/.055, 0, 1); duck = np.interp(np.arange(N), np.arange(len(duck))*48, duck).astype(F4)[:, None]
# ---------------------------------------------------------------- Geraeusche
def G(t, x, g, pan=0, nass=1, ort=None): leg(fx, t, x, g, pan, ort or wo(max(0, t)), nass)
def schlag(f=44, d=1.4, hart=.3): return .75*K('schlag_tief', 0, d*f/42, hi=300 + 5000*hart, ein=.001, aus=min(.5, d*.4), tempo=f/42)
def laut_w(t, name, g, von=0, d=None, tempo=1, hi=6000, pan=0, nass=1, aus=.5):   # Laute des Wesens (ElevenLabs), tiefer gelegt
    G(t, K(name, von, None if d is None else von + d*tempo, 70, hi, ein=.03, aus=aus, tempo=tempo), g, pan, nass)
_z = {}
def V(name, n=4):   # naechste Variante, nie zweimal dieselbe
    i = _z[name] = _z.get(name, -1) + 1; return f'{name}_{i % n + 1}'
def tritt(t, boden, g, pan=0, hi=4200, nass=1): i = _z.get('t', 0); _z['t'] = i + 1; G(t, K(V('schritt_' + boden), 0, .5, hi=hi, aus=.15, tempo=1 + .05*((i*7) % 5 - 2)), g*(1 + .12*((i*3) % 4 - 1.5)), pan, nass)
def schuss(t, g, hi=6000, pan=0, nass=1.5): i = _z['s'] = _z.get('s', -1) + 1; a = (.36, 5.02)[i % 2]; G(t, K('schuesse', a, a + .9, hi=hi, ein=.001, aus=.4, tempo=(1, .94, 1.05, .98, 1.08)[i % 5]), g*(1, .88, .95)[i % 3], pan, nass)
def galopp(a, b, takt, g, pan=lambda q: 0, hi=2600, boden='kies', laut=lambda q: 1):   # vier Aufsaetze je Sprung, Hinterbeine schwerer
    L = [t for t in alle('GALOPP') if a <= t <= b] if 'GALOPP' in EV else sorted(a + takt*(n + o) for n in range(int((b - a)/takt) + 1) for o in (0, .12, .46, .58) if a + takt*(n + o) <= b)
    for i, t in enumerate(L): q = (t - a)/(b - a); tritt(t, boden, g*laut(q)*(1 if i % 4 < 2 else .75), pan(q), hi, .6); (i % 4 == 0) and G(t, schlag(62, .3, .1), g*.7*laut(q), pan(q), .3)
def flaeche(a, b, name, g, lo=None, hi=None, von=0, ein=.4, aus=.6, pan=0, ziel=None, dauer=None):   # laengere Aufnahme, weich ueberblendet, jedes Mal anderer Einstieg
    x = K(name, lo=lo, hi=hi, ein=0, aus=0); x = x/rms(x)*.25; x = x[int(von*SR):int((dauer or len(x)/SR)*SR)]; u = int(.8*SR); n = int((b - a)*SR); y = np.zeros(n + len(x), F4); i = q = 0
    while i < n:
        s = x[q:].copy(); c = min(u, len(s)//2); s[-c:] *= np.sqrt(np.linspace(1, 0, c)); s[:c] *= np.sqrt(np.linspace(0, 1, c)) if i else 1; y[i:i + len(s)] += s; i += len(s) - c; q = int(len(x)*.37)
    leg(fx if ziel is None else ziel, a, raute(y[:n], ein, aus), g, pan)
def schwelle(t0, t1, x, g, pan=0, nass=1): G(t0, x[:int((t1 - t0)*SR)], g, pan, nass)
# Kueche: Summen in Strophen, jedes Mal andere Reihenfolge; Pfanne
s0, s1 = alle('summen'); SU = [(0.3, 4.98), (5.7, 8.25), (8.9, 11.3), (11.9, 14.35), (14.85, 17.6)]; t = s0 + .05; i = 0
for j in [0, 1, 2, 3, 4, 2, 0, 4, 1, 3, 0, 2]:
    a, b = SU[j]; b = min(b, a + s1 - t)
    if b - a < .15: break
    nah = np.interp(t, [0, 11, 13, 37, 38], [.062, .062, .085, .092, .110]); leg(sum_, t, K('summen', a, b, 90, 3200, ein=.03, aus=.05 if t + b - a > s1 - .02 else .12), nah, .1, 'haus', 1.5); t += b - a + (.62, .8, .55)[i % 3]; i += 1
# kein Teppich: nah und hell nur, wo man sie sieht; sonst leise und dumpf von unten, bei den Handybildern fast weg, hinter der Zimmertuer nur ein Rest
(p0, p1), (p2, p3) = EV['pfanne']; PF = [(p0, .024, 4600), (za('e2') - .2, .007, 1500), (za('e4'), .011, 2200), (za('e5') - .2, .004, 1100), (za('e8'), .010, 2000), (za('e12') - .1, .030, 5000), (zb('e12') + .3, .010, 2000), (za('e13') - .2, .004, 1100), (za('wesen3') - .2, .010, 2000), (za('e19'), .005, 1300), (e('tuer_knall'), .005, 700), (p1, 0, 0), (p2, .016, 1500), (p3 - 2.5, .007, 1000), (p3, 0, 0)]
for n, ((a, g, hi), (b, _, _)) in enumerate(zip(PF, PF[1:])):
    if g: flaeche(max(0, a - .15), b + (.15 if b not in (p1, p3) else 0), 'pfanne', g, 180, hi, .8 + (n*3.1) % 12, .3 if n else .8, .10 if b == p1 else .3 if b != p3 else 1.5, .12)
G(za('e12') + 2.0, K('pfanne', .4, 1.4, 180, 5200, ein=.05, aus=.4), .10, .1)
for n, t in enumerate(alle('treppe_schritte')): G(t, K('diele_knarrt', *((0, .7) if n % 2 else (.85, 1.35)), hi=3500, aus=.2), .07, .05); tritt(t, 'holz', .06, 0, 1800)
for t in alle('vibrieren'): G(t, K('handy_vibriert', .1, .42, aus=.05), .26, .1, .4); G(t + .38, K('handy_vibriert', .55, .87, aus=.05), .24, .1, .4)
G(e('foto', 0, -.05), K('sog_schnitt_2', 0, 2.2, hi=2500, aus=1), .09); G(e('foto'), schlag(46, 1.6, .05), .16)
# Sie dreht sich, sie rennt
G(e('gesicht_dreht', 0, .2), K('stoff', .4, 1.5), .09); G(e('gesicht_dreht', 1, -.3), K('koerper_faellt_4', 0, .3, 400, 4000, tempo=1.5), .05); schwelle(65.6, 69.2, K('turm_eisen_knarrt', 0, 3, 120, 1800, tempo=.72, aus=.4), .13); schwelle(e('maul1'), e('maul1', 1), K('tuer_knarrt', .4, 4, 200, 2600, tempo=.72, aus=.4), .20); laut_w(66.9, 'monster-zombie_ruhig', .15, tempo=.86); laut_w(70.7, 'monster-zombie_ruhig_2', .22, tempo=.80, d=2.6)
for n, t in enumerate((66.35, 67.5, 68.7, 69.85, 71.0, 72.1)): tritt(t, 'holz', .055 + .012*n, .05, 1500); G(t + .3, K('knochen_brechen_1', .05 + .3*(n % 3), .35 + .3*(n % 3), 200, 3500, tempo=.9, aus=.12), .05 + .012*n)
G(e('rennt_los', 0, -.05), schlag(42, 1.6, .3), .34)
for n in range(int((e('tuer_knall') - e('rennt_los'))/.21)): t = e('rennt_los') + .1 + n*.21; tritt(t, 'holz', .16 + .012*n, -.2, 2800)
for n in range(int((e('kind_rennt', 1) - e('kind_rennt'))/.27)): tritt(e('kind_rennt') + n*.27, 'holz', .13, .05, 4000, .6)
G(e('tuer_auf_kind'), K('klinke_1'), .22, .1); G(e('tuer_knall'), K('tuer_knallt'), .75, 0, 1.2); G(e('tuer_knall'), schlag(48, 1.2, .3), .36); G(e('tuer_knall', 0, .32), K('riegel_1'), .22, .1)
for n, t in enumerate((.9, 2.2)): G(e('tuer_knall', 0, t), K('atem_frau', *((.1, .9) if n else (1.5, 2.2)), 300, 4500, tempo=1.25), .05, 0, .2)      # eigener Atem, dann nichts
schwelle(e('klinke'), e('klinke', 1), K('klinke_ruettelt', 0, 1.6, hi=3500, aus=.2), .20)
for a, b, von in ((0, 1.9, .5), (3.1, 5.0, 2.6), (10.9, 12.6, 5.0), (14.0, 16.0, 3.2), (17.6, 19.0, 1.0), (21.3, 23.0, 4.4)): G(e('kratzen', 0, a), K('kratzen_1', von, von + b - a, 200, 2600, ein=.1, aus=.25), .10 if a < 10 else .055, -.15)
schwelle(e('schrank_knarrt'), e('schrank_knarrt', 1) + .3, K('tuer_knarrt', 2.4, 4.4, aus=.4), .32, .2); G(e('hand_winkt', 0, -.3), K('stoff', 1.0, 1.9), .06, .2)
# Im Schrank
G(e('schrank_rein'), K('stoff', 0, 1.6), .12); G(e('schrank_rein', 0, .6), K('vorhang_2', 0, 1.4, hi=3500), .08); G(e('schrank_zu_leise'), K('tuer_zu', hi=1800), .12)
_h = K('mensch-herzschlag_laut', 0, .62, hi=2600, ein=.01, aus=.16)
def herz(a, b, g0, g1, bpm0, bpm1):   # echter Doppelschlag, wird lauter und schneller
    t = a
    while t < b: q = (t - a)/(b - a); leg(hz, t, _h, 1.22*(g0 + (g1 - g0)*q)); t += 60/(bpm0 + (bpm1 - bpm0)*q)
for h_ in ((49.5, 61.4, .10, .20, 70, 92), (61.8, 73.5, .20, .42, 92, 142), (74.9, 79.2, .34, .40, 150, 160), (79.7, 93.4, .38, .16, 138, 88), (93.8, 107, .16, .20, 88, 100), (107.4, 125, .34, .24, 118, 104), (125, 137, .22, .34, 104, 128), (137.1, 143.4, .34, .50, 128, 156), (143.6, 157.8, .40, .46, 150, 152), (159.9, 172.2, .44, .36, 146, 128), (172.6, 182.2, .38, .50, 134, 158), (186.9, 207.5, .34, .20, 132, 96), (208, 214.3, .22, .34, 96, 126), (215.2, 228, .40, .44, 140, 156), (244.4, 257, .18, .34, 100, 136), (258.2, 270.9, .36, .30, 146, 126), (271.8, 291, .36, .30, 146, 132), (291.6, 304, .32, .28, 140, 128), (311, 344, .20, .44, 88, 146), (345, 361, .44, .40, 146, 138), (361, 374, .38, .34, 150, 136), (416, 428, .16, .34, 100, 138), (453.7, 470, .22, .34, 104, 126), (470, 482, .34, .40, 126, 140), (498.6, 509.6, .30, .48, 128, 160), (514.6, 518.0, .34, .26, 118, 96), (529.6, 544.5, .30, .40, 130, 150)): herz(*h_)
for a, von, g in ((-.4, .1, .05), (3.4, 2.9, .04), (6.6, 4.8, .045)): G(e('herz', 0, a), K('atem_frau', von, von + 1.1, 200, 4000, tempo=1.1), g, -.15, .3)
for n, t in enumerate(alle('schritte_treppe_runter')): G(t, K('schritte_treppe', *((4.2, 4.6), (5.0, 5.4), (6.2, 6.7), (12.5, 12.95))[n % 4], hi=700, aus=.15), .20 - .02*n, -.2, 1.5, 'haus')
G(e('haustuer_auf'), K('tuer_knarrt', 2.5, 4.4, hi=900, aus=.4), .22, -.2, 1.5, 'haus'); G(e('haustuer_auf', 0, 1.5), K('tuer_zu', hi=700), .16, -.2, 1.5, 'haus')
schwelle(e('hals'), e('hals', 1), K('turm_eisen_knarrt', 0, 2.4, 120, 1800, tempo=.8, aus=.3), .13, 0); G(e('hals', 0, .1), K('stoff', .8, 2.4, tempo=.9), .20); schwelle(e('maul2'), e('maul2', 1), K('tuer_knarrt', .3, 4, 200, 2400, tempo=.66, aus=.4), .26); laut_w(139.4, 'monster-zombie_ruhig', .24, tempo=.78, d=3.4)
for n, t in enumerate((137.5, 137.95, 138.3, 138.75, 139.1, 139.5)): G(t, K('knochen_brechen_%d' % (n % 2 + 1), .05 + .35*(n % 3), .40 + .35*(n % 3), 150, 4200, aus=.15), .13, .1)
G(141.3, K('schreck_schlag_1', .0, 2.2, aus=1.4), .20); G(141.3, K('schrei_verzerrt_2', 0, 1.6, 200, 4000, tempo=.8, aus=.8), .13)
G(e('raus'), K('schrei_verzerrt_1', 0, 2.0, aus=.6), .30); G(e('raus'), K('geigen_reissen_2', 0, 1.8, aus=.7), .22); G(e('raus', 0, .15), K('stoff', 0, 1.2), .14); G(e('raus', 0, .5), K('koerper_faellt_1'), .22)
G(e('schrank_knall'), K('tuer_knallt', tempo=1.12), .60); G(e('schrank_knall'), schlag(58, .9, .3), .26)
for n in range(5): G(e('finger', 0, .1 + .33*n), K('kratzen_1', .4 + 1.3*n, .75 + 1.3*n, 300, 3500, ein=.02, aus=.12), .15, -.2 + .1*n); G(e('finger', 0, .14 + .33*n), K('diele_knarrt', .85, 1.2, tempo=1.3 + .06*n), .10, -.2 + .1*n)
for n, t in enumerate(alle('stoesse')): G(t, K('schlaege_schrank', *((.8, 1.08), (1.1, 1.4), (1.4, 1.7), (1.8, 2.3))[n % 4], aus=.08), .34 + .07*n); G(t, schlag(60, .5, .2), .16 + .03*n)
G(e('schrank_auf'), K('fluegeltuer_knallt', .38, 2.4, aus=.6, tempo=1.1), .55); G(e('sturz'), K('koerper_faellt_2'), .42); G(e('sturz'), schlag(66, .5, .1), .18)
k0, k1 = alle('klettert')
for n, (f, nm, a, b, g) in enumerate(((0, 'diele_knarrt', .1, .75, .20), (.14, 'kratzen_1', 5.9, 6.9, .16), (.36, 'tuer_knarrt', 2.8, 4.2, .20), (.45, 'schritt_holz_1', 0, .5, .24), (.62, 'diele_knarrt', .85, 1.35, .20), (.80, 'schritt_holz_4', 0, .5, .26), (.86, 'stoff', .9, 2.2, .10))): G(k0 + f*(k1 - k0), K(nm, a, b, hi=3600, aus=.2), g, .1)
G(k0 + .4, K('atem_mann', 0, 2.6, hi=2400, tempo=.7, aus=.6), .10); G(k1 - .6, K('atem_frau', 3.0, 5.0, hi=2600, tempo=.62, aus=.6), .13)
for t in alle('zurueck_schritte'): tritt(t, 'holz', .10, 0, 3200, .5); tritt(t + .55, 'holz', .21, .1, 2200); G(t + .55, schlag(70, .3, .05), .07)
G(e('zimmertuer_auf'), K('fluegeltuer_knallt', .38, 3, aus=.8), .60, -.3); G(e('zimmertuer_auf'), schlag(46, 1.3, .3), .40, -.2); G(e('zimmertuer_auf'), K('schreck_schlag_2', 0, 3, aus=1.5), .30); laut_w(174.3, 'monster-zombie_ruhig_2', .20, tempo=.84, pan=-.3); laut_w(177.6, 'monster-zombie_ruhig', .18, tempo=.72, pan=.3, d=2.6); laut_w(180.0, 'monster-zombie_ruhig_2', .22, tempo=1.0, pan=-.2, d=1.6); schwelle(e('springen', 0, -1.0), e('springen'), K('geigen_steigen_1', 8, 9.2, aus=.05), .16)
for n, t in enumerate((176.2, 177.0, 177.7, 178.8, 179.95, 180.55, 181.2, 181.9)): G(t, K('knochen_brechen_%d' % (n % 2 + 1), .05 + .35*(n % 3), .38 + .35*(n % 3), 200, 4500, aus=.12), .10, -.3 + .6*(n % 2))
G(e('springen'), K('monster-zombie_angriff'), .40, -.2); G(e('springen', 0, .1), K('monster-zombie_angriff_2', tempo=.9), .40, .2); G(e('springen'), K('schreck_schlag_1', 0, 2.5, aus=1.2), .30); G(e('zwaengt'), K('schrank_schrammt', .2, 1.8, hi=2600, aus=.3), .17, -.3); G(e('zwaengt', 0, .5), K('diele_knarrt', 0, .8), .16, -.3)
# Kampf und Sprung aus dem Fenster
BR = ((.15, 3.4), (3.95, 7.3))   # zwei Bruellen in der Aufnahme
def bruell(t, i, g, hi=6000, tempo=1, d=None, pan=0, nass=1.4): a, b = BR[i % 2]; b = min(b, a + d*tempo) if d else b; G(t, K('bruellen', a, b, hi=hi, aus=.35, tempo=tempo), g, pan, nass)
bruell(e('springen'), 0, .30, tempo=1.12, d=2.0); G(e('springen', 0, .32), K('koerper_faellt_1'), .40); G(e('springen', 0, .34), schlag(50, 1, .3), .28)
FERN = [(.0, 'koerper_faellt_2'), (.75, 'schlaege_schrank'), (1.5, 'koerper_faellt_4'), (2.1, 'schrank_schrammt'), (2.9, 'glas_zerbricht_2'), (4.6, 'koerper_faellt_1'), (6.9, 'schlaege_schrank'), (9.2, 'koerper_faellt_2'), (12.8, 'schrank_schrammt'), (15.1, 'koerper_faellt_4')]
for a, nm in FERN:
    t = e('springen', 0, .9 + a)
    if t < e('kampf', 1): q = t < e('sprung'); G(t, K(nm, .1 if 'faellt' in nm else .8 if 'schlaege' in nm else 0, 1.5, hi=4500 if q else 650, aus=.4), .30 if q else .16, -.25, 1 if q else 1.8)
G(e('fenster_auf', 0, -.1), K('fenster_auf', 1.0, 2.0, aus=.25), .24, .1); G(e('fenster_auf', 0, .75), K('fluegeltuer_knallt', .38, .9, aus=.2, tempo=1.3), .12, .1); G(e('sprung', 0, -.1), K('stoff', .8, 1.7), .14); G(e('sprung'), K('wind', 6, 7.0, 150, 1600, ein=.2, aus=.12), .14)
G(e('aufprall'), K('koerper_faellt_1'), .60, 0, .8); G(e('aufprall'), schlag(54, .8, .2), .32); G(e('aufprall', 0, .03), K('schaufel_erde_1', 0, .3, hi=3500), .22); G(e('bein'), K('diele_knarrt', .92, 1.3, 250, 4200, tempo=1.35), .24, 0, .3)
so, s1_ = alle('schreien_oben')
for a, i, tp, d, g in ((0, 1, 1.18, 1.5, .085), (2.0, 0, 1.0, 2.6, .095), (5.2, 1, .92, 3.0, .085)): bruell(so + a, i, g, 900, tp, min(d, s1_ - so - a), -.2, 2.4)
for a in (0, 1.05, 2.0): G(e('schreien_oben', 0, 5.0 + a), K('schaufel_erde_2' if a else 'stoff', 0, .8, hi=2400, aus=.3), .08)
for n, t in enumerate(alle('tippen')): G(t, K('lichtschalter_2' if n % 2 else 'lichtschalter_4', 0, .1, 900, 5000, tempo=1.7), .05, .1, .2)
schwelle(e('klingelt'), e('klingelt', 1), K('freiton_1', .2, 2.2, 350, 3100, aus=.05), .06, .12, .3); G(e('abgehoben'), K('hoerer_ab', 0, .3, 350, 3100), .06, .12, .3)
# Das Doppelwesen kommt
bruell(e('bruellen'), 0, .34, 1500, .80, e('bruellen', 1) - e('bruellen'), 0, 2.2)
for n, t in enumerate(alle('poltern')): G(t, K('koerper_faellt_%d' % (1, 2, 4)[n % 3], hi=700), .30 + .05*n, 0, 1.8); G(t, schlag(48 + 3*(n % 2), .5, .05), .18 + .03*n)
G(e('haustuer_knall', 0, .06), K('glas_zerbricht_1'), .30, .2); G(e('haustuer_knall', 0, .5), K('schlaege_schrank', 1.4, 2.6, 200, 4000), .14, -.2)
for n, t in enumerate((1.6, 2.2, 2.9)): tritt(e('haustuer_knall', 0, t), 'stein', .20, 0, 1800)
for n in range(3): G(e('haustuer_knall', 0, 4.6 + .35*n + .1*(n % 2)), K('kratzen_1', 1 + n, 1.3 + n, 500, 4500, ein=.02), .08, .1*n - .1)
galopp(e('doppel_rennt'), e('doppel_rennt', 1), .46, .22, laut=lambda q: .45 + .75*q); bruell(e('doppel_rennt', 1, -1.6), 1, .22, 4500, .85, 1.8); G(e('handy_faellt', 0, -.2), K('stoff', 1.5, 2.1), .08); G(e('handy_liegt'), K('koerper_faellt_4', 0, .25, 300, 3500, tempo=1.7), .16)
# Polizei: Sirene kurz und fern, Schuesse gedaempft
s, t = alle('sirene'); L = K('polizei_fern_3', 0, None, 250, 1900); n = int((min(t, e('schuesse') + .4) - s)*SR); q = np.linspace(0, 1, n); leg(fx, s, raute(L[:n]*np.interp(q, [0, .3, .6, 1], [.15, .8, .7, .05]).astype(F4), .8, .6), .14, -.2)
G(e('bremsen', 0, -.35), K('reifen', 2.6, 4.3, hi=3600, ein=.2, aus=.12), .22, -.25); G(e('bremsen', 0, .95), K('autotuer_1'), .20, -.3); G(e('bremsen', 0, 1.35), K('autotuer_3'), .20, -.1)
for n, t in enumerate(alle('schuesse')): schuss(t, .25, 3400, -.3 + .15*(n % 3))
bruell(e('schuesse', 5), 0, .15, 3500, .85, 2.4, .1); G(e('schuesse', 8, .15), K('schlaege_schrank', .8, 2.2, hi=1500), .16, .2); bruell(e('schuesse', 11), 1, .12, 2500, .8, 2.2, .1)
for a in (-3.6, -2.5, -1.3): G(e('gehoben', 0, a), K('schaufel_erde_%d' % (3 + (a > -3)), 0, .5, hi=2200, aus=.2), .07)
G(e('gehoben'), K('stoff', 0, 1.5), .14); G(e('wagentuer'), K('autotuer_2'), .34, .1, .8)
# Fahrt: tiefer Motor nur im Wagen, unter den Stimmen kaum da
def motor(a, b, g, hi=260, von=0, ein=.5, aus=.6): flaeche(a, b, 'auto_innen', g, 35, hi, von, ein, aus)
motor(e('wagen_faehrt'), e('bremst', 0, .4), .050); G(e('wagen_faehrt'), K('motor_start_1', .4, 3.0, hi=1400, aus=1.2), .15); galopp(e('wagen_faehrt', 0, 1.4), e('bleibt_stehen', 0, -.2), .44, .10, hi=1300, laut=lambda q: 1 - .75*q)
G(e('hocke'), K('atem_mann', 0, 1.3, hi=900, tempo=.75), .05); G(e('springt'), schlag(70, .4, .05), .10); G(e('springt', 0, .1), K('wind', 6, 7.0, 150, 1100, ein=.5, aus=.1), .12)
G(e('dach_knall'), K('blech', .95, 1.9, aus=.4), .70); G(e('dach_knall'), schlag(44, 1.4, .3), .42)
s, t = alle('schlingern'); G(s, K('reifen', 1.6, 4.4, hi=3000, aus=.2), .22, -.3); G(s + 3.1, K('reifen', 2.3, 4.3, hi=2600, tempo=1.12, aus=.2), .20, .3)
for a, w in ((.9, 2.4), (2.4, 3.45), (4.3, 2.4)): G(s + a, K('blech', w, w + .5, aus=.15), .20, .1)
for n, t in enumerate(alle('deckenschuesse')): schuss(t, .50, 4200, .15, .8)
kr = e('krallen')
spitze = lambda x: x/max(np.abs(x).max(), .03)
for n, (a, w) in enumerate(((0, .97), (.42, 3.43), (.95, 4.35))): G(kr + a, spitze(K('blech', w, w + (.75 if n == 2 else .4), aus=.1, tempo=(1.3, .96, .92)[n])), (.32, .24, .28)[n], -.25 + .2*n); G(kr + a, schlag(64, .35, .3), .18)
G(e('dach_reisst'), K('blech', 5.55, 7.5, aus=.4, tempo=.95), .55, .1); G(e('cop2_weg', 0, -.15), K('stoff', 0, 1.0, tempo=1.2), .16, .15); G(e('cop2_weg'), K('wind', 6, 7.4, 150, 1500, ein=.1, aus=.6), .16, .1); bruell(e('cop2_weg', 0, .1), 0, .16, 1400, .8, 1.6)
for n, t in enumerate(alle('schuss_dach')): schuss(t, .55, 4800, 0, .8)
s, t = alle('bremst'); G(s, K('reifen', 4.25 - (t - s), 4.3, hi=3200, ein=.15, aus=.06), .30); G(e('steht'), schlag(58, .6, .1), .16); G(e('tuer_auf_raus'), K('autotuer_4'), .30, .2)
# Unter dem Wagen: der Motor brummt, sonst Stille
s, t = alle('motor_laeuft'); flaeche(s, t, 'auto_innen', .034, 35, 170, 6, 1.0, .5)
for a in (0, .8, 1.5): G(e('kind_unter', 0, a), K('schaufel_erde_%d' % (1 + int(a*2) % 4), 0, .6, hi=2400, aus=.2), .11)
for t in alle('schuesse_draussen'): schuss(t, .28, 1900, .2, 1)
# Der Polizist dreht sich um und rennt weg, das Wesen springt auf und hinterher
G(301.4, K('stoff', .3, .8), .10, .1); t = 301.78; n = 0
while t < 304.6: tritt(t, 'kies', .16*(1 - (t - 301.7)/3.4), .1 + .5*(t - 301.7)/3, 2600); t += .27 + .01*(n % 3); n += 1
G(e('jagt', 0, .55), K('koerper_faellt_2', hi=1500), .16, .15); galopp(e('jagt', 0, .75), e('jagt', 1), .42, .24, lambda q: .1 + .6*q, 1700, laut=lambda q: 1 - .8*q)
for n, t in enumerate(alle('schuesse_wald') + [e('letzter_schuss')]): schuss(t, .15 - .02*n, 1000, .45, 3)
# Sie kommt: ein Fuss schlurft, einer tritt auf
w0, w1 = alle('wesen_kommt'); t = w0; n = 0
while t < w1: q = (t - w0)/(w1 - w0); (tritt(t, 'kies', .07 + .13*q, .25 - .25*q, 2600) if n % 2 == 0 else G(t, K('station4_schlurfen', (n*1.7) % 9, (n*1.7) % 9 + .7, hi=2400, ein=.05, aus=.25), .07 + .10*q, .25 - .25*q)); t += (.62, .86)[n % 2]; n += 1
for n, t in enumerate((e('kralle1'), e('kralle2'))): G(t - .75, K('diele_knarrt', .1, .6, 200, 3000, tempo=1.25), .10, .1); G(t - .38, K('tuer_knarrt', 3.0, 3.5, 200, 3000, tempo=1.2), .10, .1); G(t, K('diele_knarrt', .88, 1.3, 200, 4200, tempo=1.1 + .1*n), .26, .1)
for t, g, q in ((e('kralle_faellt'), .11, .8), (339.7, .09, .92)): G(t, K('schluessel_faellt', 1.14, 1.75, 500, 3200, tempo=q, aus=.3), g, .1)   # die Krallen fallen auf den Asphalt (Aufnahme hat vorn 1,15 s Stille)
s, t = alle('gesicht_rutscht'); G(s, K('stoff', .3, 1.4, 100, 1500, tempo=.62), .13); s, t = alle('gesicht_hoch'); G(s, K('stoff', 1.2, 2.2, 100, 1900, tempo=.75), .14); G(t - .1, K('diele_knarrt', .9, 1.15, 200, 2500, tempo=1.5), .08)
G(e('bueckt'), K('diele_knarrt', 0, .8, 120, 1800, tempo=.75), .11); G(e('bueckt', 0, .4), K('atem_mann', 0, 2.4, hi=2000, tempo=.75, aus=.5), .09); G(e('legt_sich', 0, .5), K('koerper_faellt_2', hi=1600), .18); G(e('legt_sich', 0, .2), K('stoff', 0, 1.4), .09)
s, t = alle('kriecht'); t = min(t, 358.2); n = 0
while s < t: G(s, K(('schaufel_erde_1', 'kratzen_1', 'schaufel_erde_4')[n % 3], .0 if n % 3 != 1 else 2 + n*.4, (.5 if n % 3 != 1 else 2.6 + n*.4), hi=2400, ein=.03, aus=.2), .11, .15*(-1)**n); s += (.8, .55, .7)[n % 3]; n += 1
galopp(358.4, 361.3, .42, .20, lambda q: .2 + .4*q, 1700, laut=lambda q: 1 - .85*q)   # sie springt auf und verschwindet im Wald
for t in np.arange(e('schuss_ablenkung'), e('schuss_ablenkung', 1), .75): schuss(t, .20, 1500, .4, 2)
for a in (0, .7, 1.4): G(e('kind_raus', 0, a), K('schaufel_erde_%d' % (2 + int(a > 1)), 0, .6, hi=2600, aus=.2), .11)
s, t = alle('einsteigen'); G(s, K('stoff', 0, 1.6), .11); G(s + 1.4, K('station4_schlurfen', 2, 3.2, hi=2600, aus=.4), .09); G(e('tuer_zu_fahrer'), K('autotuer_2', tempo=.97), .36, -.15, .8)
# Er faehrt selbst
G(e('gas'), K('motor_start_2', .3, 3.4, hi=1500, aus=1.4), .20); G(e('los'), K('reifen', 3.0, 4.1, hi=2600, ein=.05, aus=.3), .20); bruell(e('los', 0, .9), 0, .10, 900, .8, 1.8, 0, 2); s, t = alle('wagen2'); motor(s + .5, e('bremst2', 1), .044, 240, 9)
for n, t in enumerate(alle('funk')): G(t, K('funk_%d' % (n % 4 + 1), .55, None, 400, 3400), .10, .2, .3)
for a, d in ((0, 1.1), (.75, 1.15)): G(e('rutscht', 0, a), K('reifen', 3.1, 4.2, hi=1900, ein=.15, aus=.2, tempo=d), .13, -.3 + a*.7)
galopp(e('rennt_neben'), e('rennt_neben', 1), .40, .15, lambda q: .6, 1500)
for a in (.9, 2.3, 3.6): G(e('rennt_neben', 0, a), K('schlaege_schrank', .8 + .3*int(a), 1.05 + .3*int(a), 200, 1600), .10, .65)
G(e('vollgas'), K('motor_start_3', .5, 3.6, hi=1100, ein=.4, aus=1.5), .15)
for t in alle('funk_schuesse'): G(t, K('schuesse', .36, .75, 420, 2800, ein=.001, aus=.12, tempo=1.05), .16, .2, .3)
for n in range(4): G(e('bruecke_auf', 0, .4 + n*.62), schlag(80, .22, .1), .10, -.2 + .4*(n % 2))   # Fugen der Fahrbahn
s, t = alle('bremst2'); G(s, K('reifen', 4.3 - (t - s), 4.3, hi=3200, ein=.2, aus=.06, tempo=1), .30); G(e('steht2'), schlag(56, .6, .1), .16)
# Bruecke
G(e('tuer_auf2'), K('autotuer_4', tempo=.95), .26, -.2); G(e('ausgestiegen'), K('schritt_stein_2', 0, .5, hi=3000), .16)
for n in range(3): tritt(e('ausgestiegen', 0, 1.1 + 1.3*n), 'stein', .10, 0, 3000)
S = alle('schlaegt_metall')
for n, t in enumerate(S): G(t, K('bruecke', .06, 3.2, hi=5200 if n % 2 else 3600, ein=.001, aus=1.4, tempo=(1, 1.07, .95, 1.03)[n % 4]), .36*(.8, 1, .88)[n % 3], (-.25, .2, 0)[n % 3])
s, t = alle('bruecke_droehnt'); flaeche(s, t, 'bruecke', .030, 60, 420, 1.0, 1.6, 1.8, dauer=8); bruell(S[1] + .25, 1, .20, 3200, .82, 2.6); bruell(e('laesst_los', 0, -.2), 0, .22, 4200, .95, 2.2); G(e('laesst_los', 0, .5), K('koerper_faellt_2'), .22)
G(e('umarmt'), K('stoff', 0, 1.8), .13, 0, .4)
galopp(e('kommt'), e('kommt', 1), .48, .22, hi=2400, boden='stein', laut=lambda q: .35 + .85*q); bruell(e('kommt', 1, -1.7), 1, .22, 4200, .86, 1.9)
for n, t in enumerate(alle('schuesse_bruecke') + alle('schuesse3') + alle('schuesse4')): schuss(t, .30, 3200, -.35 + .2*(n % 4), 1.6)
G(e('packt_cop4'), K('koerper_faellt_1'), .40, .2); G(e('packt_cop4', 0, .1), K('stoff', 0, 1.2), .15, .2); G(e('cop4_weg'), K('koerper_faellt_4', hi=2000), .30, .3)
G(e('zuendet', 0, -.62), K('feuer', 0, 5.0, aus=2.5), .62); bruell(e('zuendet', 0, .5), 0, .26, 4500, .9, 3.0)
f0, f1 = alle('feuer'); pf = [(f0 + 3.2, .024), (e('still'), .034), (e('still', 1), .030), (P['zeilen']['e76']['a'], .018), (f1, .010)]
for (a, g), (b, _) in zip(pf, pf[1:]): flaeche(a, b, 'feuer', g, 90, 3000, 3.2 + (a % 3), .5, .5, dauer=12.4)
G(e('regt_sich'), K('kratzen_1', 6.6, 7.4, 200, 2600), .18); bruell(e('regt_sich', 0, .3), 1, .22, 3200, .8, 2.2)
G(e('cop_weggezogen'), K('station4_schlurfen', 5, 6.6, hi=2600, aus=.4), .18, .2)
s, t = alle('klettert2'); n = 0
while s < t: G(s, K('bruecke', .06, .9, 200, 2600, ein=.001, aus=.5, tempo=1.5 + .12*(n % 3)), .10, .1 + .08*n); G(s + .12, K('kratzen_1', (n*.9) % 6, (n*.9) % 6 + .3, 600, 4000, ein=.01), .07, .1 + .08*n); s += (.55, .8, .62)[n % 3]; n += 1
G(e('packt2'), K('koerper_faellt_2'), .32, .3); bruell(e('packt2', 0, 1.9), 0, .18, 3000, .86, 2.6, .3); bruell(e('faellt_fluss', 0, -.3), 1, .16, 1800, .78, 1.7, .1, 2.5)
G(e('platsch'), K('station4_wasser_schiesst', .28, 1.8, hi=2200, ein=.002, aus=1.2, tempo=.8), .38, 0, 2); G(e('platsch'), schlag(46, 1.2, .1), .24)
leg(fx, e('letzter_blick', 0, -.05), K('summen', 5.7, 8.2, 90, 2600, ein=.1, aus=.3, tempo=.88), .055, 0, 'bruecke', 2.6)   # das Summen kommt zurueck
# Regen nur, wo das Bild ihn zeigt, kurz und leise
for a, d, g in ((e('gehoben', 0, -.6), 4.2, .012), (e('wagen_faehrt', 0, .6), 4.5, .010), (e('letzter_schuss', 0, .5), 4.0, .012), (e('bruecke_auf', 0, .1), 3.6, .009)): flaeche(a, a + d, 'regen_fenster', g, 350, 3200, 3 + a % 9, 1.2, 1.6)
# ---------------------------------------------------------------- Klangteppiche: sparsam, mit echten Pausen
STUECK = dict(doppel=('drone_dunkel', 40, 2200, 0), unten=('spannung_teppich_1', 40, 3500, 1), steigt=('geigen_steigen_1', 60, 5200, 2), horror=('spannung_teppich_2', 40, 3500, 1), jagd=('musik-spannung_2', 40, 4200, 5))
def stueck(a, b, name, ab, db, ein=2., aus=2.):   # Klangteppich aus der Sammlung, nahtlos verlaengert; 'steigt' endet genau mit dem Bild
    nm, lo, hi, dazu = STUECK[name]; d = b - a; n = int(d*SR); x = K(nm, lo=lo, hi=hi, ein=0, aus=0); x = x/rms(x)*10**((db + dazu)/20); u = int(1.2*SR)
    if name == 'steigt' and len(x) >= n: y = x[len(x) - n:].copy() if nm == 'x' else x[:n].copy()
    else:
        y = np.zeros(n + len(x), F4); i = 0
        while i < n: s_ = x.copy(); s_[:u] *= np.sqrt(np.linspace(0, 1, u)); s_[-u:] *= np.sqrt(np.linspace(1, 0, u)); y[i:i + len(s_)] += s_; i += len(s_) - u
        y = y[:n]
    if name == 'steigt': y = y*np.linspace(.35, 1.5, len(y))
    y = raute(y, ein, aus); v = int(.017*SR); i = int(a*SR); m_ = min(len(y), N - i); mus[i:i + m_, 0] += y[:m_]; mus[i + v:i + m_, 1] += y[:m_ - v]
for q in [(za('e8') + 1, za('kind0') - .3, 'doppel', 122, -39, 3, .4), (e('foto'), zb('e17'), 'unten', 62, -36, .4, 1), (e('gesicht_dreht', 0, .3), 73.45, 'steigt', 92, -31, 2, .12), (e('rennt_los'), e('tuer_knall'), 'jagd', 24, -28, .05, .03), (za('e30'), e('raus', 0, -.05), 'steigt', 112, -34, 1.5, .05), (e('raus'), e('schrank_knall'), 'jagd', 40, -29, .05, .03),
          (za('e35'), e('springen', 0, -.1), 'unten', 22, -35, 1.5, .05), (e('springen'), e('aufprall'), 'jagd', 52, -29, .05, .04), (za('e45'), za('wesen8') + 3.2, 'horror', 0, -35, 1, 1), (e('doppel_rennt'), za('e48'), 'jagd', 64, -30, .1, .8), (za('e49'), e('wagentuer', 0, .9), 'jagd', 84, -34, .3, 1.2), (za('e51'), e('dach_knall', 0, -.1), 'steigt', 52, -36, 2, .05),
          (e('schlingern'), e('deckenschuesse', 0, -.2), 'jagd', 104, -34, .3, .2), (za('e52') + 2.6, e('krallen'), 'steigt', 118, -36, 1, .03), (e('wesen_kommt'), za('e60'), 'doppel', 302, -39, 4, 2), (za('e61') + 1, za('e62') + 2, 'unten', 72, -38, 2, 2), (za('e63'), za('cop18'), 'doppel', 332, -38, 1.5, .3), (za('wesen15'), e('gas'), 'steigt', 66, -37, 2, .2),
          (za('e67'), za('notruf7') - .2, 'jagd', 112, -35, 2, 1), (za('e70') + 1, e('bremst2'), 'jagd', 128, -35, 1.5, .4), (za('mama5') + 1, za('cop31'), 'doppel', 402, -39, 3, 1), (e('bruecke_droehnt'), zb('cop32') + 1.5, 'horror', 40, -36, 1, 1.5), (e('kommt'), za('cop34'), 'jagd', 142, -34, .4, .5), (e('regt_sich'), za('e76') - .3, 'jagd', 30, -35, .1, .6), (e('klettert2'), e('faellt_fluss'), 'steigt', 100, -35, 1.5, .4), (za('mama9') - 1, D - .3, 'doppel', 560, -41, 2, 2.5)]: stueck(*q)
# Klopfen an der Zimmertuer (genau auf den Stoessen im Bild), Kuehlschrank und Wohnung, Maentel im Schrank, Gewitter
for n, t in enumerate(alle('klopft')): a = (.250, .500, .725, .975, 1.200, 1.450)[n]; G(t, K('faust_tuer_1', a + .012, a + .20, 60, 2600 if n % 2 else 3200, ein=.002, aus=.06), .46 if t < 90 else .30, 0, 1.1)
flaeche(0, e('tuer_knall'), 'neonroehre', .020, 50, 900, .2, 1.0, .6); flaeche(0, e('tuer_knall'), 'alltag-amb_wohnung', .030, 80, 2500, .5, 1.0, .8)
for n, a in enumerate(np.arange(e('schrank_rein') + 3.2, e('heraus_ruck') - 1.4, 3.7)): G(a + .5*np.sin(n*2.3), K(('alltag-stoff_jacke', 'stoff', 'alltag-stoff_jacke_2', 'alltag-stoff_wolle')[n % 4], .1, 1.2, 200, 3800, ein=.1, aus=.4), .075, .4*np.sin(n*1.7))
G(e('hals', 0, .2), K('alltag-stoff_jacke_2', 0, 2.0, 150, 4200, ein=.2, aus=.6), .20, .15); G(e('hals', 0, 1.3), K('alltag-stoff_wolle', 0, 1.4, 150, 4200, ein=.1, aus=.5), .16, -.2)
G(e('gehoben', 0, 1.25), K('alltag-stoff_jacke', .1, 1.2, 200, 3800, ein=.1, aus=.4), .16, .1)   # er traegt das Kind zum Wagen
for n, t in enumerate(alle('blitze')): im_auto = 244 < t < 291 or 374 < t < 480; G(t + (.35, .8, .55, 1.0)[n % 4], K(('donner', 'effekt-donner', 'donner', 'raum-sturm')[n % 3], (0, .25, 2.0)[n % 3], (4.6, 3.0, 6.8)[n % 3], 35, 900 if im_auto else 2600, ein=.03, aus=1.4, tempo=(.9, .75, 1.0)[n % 3]), (.20, .16, .22)[n % 3]*(.7 if im_auto else 1), .5*np.sin(n*2.1))
# ---------------------------------------------------------------- Mischung
if os.environ.get('SPUREN'): [sf.write(f'{B}/bus_{n}.wav', x[::4].astype(F4), SR//4) for n, x in (('st', st), ('mus', mus), ('fx', fx), ('sum', sum_))]
# Schreckmomente: davor fast still, dann mehrere Schichten genau auf dem Bild, der letzte am staerksten
S3 = lambda *n: [K(q, aus=.4) for q in n]
SCHRECK = [(e('ruck'), S3('schreck_schlag_1', 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_1'), 1.0, .62), (e('heraus_ruck'), S3('schreck_schlag_2', 'monster-zombie_angriff', 'geigen_reissen_2', 'schrei_verzerrt_2'), 1.0, .66), (e('haustuer_knall'), S3('schreck_schlag_1', 'fluegeltuer_knallt', 'monster-monster_bruellt', 'glas_zerbricht_1', 'geigen_reissen_1'), 1.0, .66),
           (e('krallen'), S3('schreck_schlag_2', 'blech', 'schrei_verzerrt_1', 'geigen_reissen_2'), 1.02, .74), (e('regt_sich'), S3('schreck_schlag_1', 'monster-zombie_angriff_2', 'schrei_verzerrt_2', 'geigen_reissen_1', 'monster-monster_bruellt'), 1.05, 1.0), (e('letzter_blick'), S3('schreck_schlag_2', 'schreck_schlag_1', 'schrei_verzerrt_1', 'monster-zombie_angriff', 'geigen_reissen_2', 'monster-monster_bruellt'), 1.16, .95)]
NACH = np.ones(N, F4)
for t, L, g, w in SCHRECK:
    y = np.zeros((int(6*SR), 2)); schreckschlag(y, .5, L); y = np.tanh(y*2.2)/2.2; y *= np.interp(np.arange(len(y))/SR, [0, 1.6, 2.6, 5.5, 6], [1, 1, .55, 0, 0])[:, None]; i = int((t - .5)*SR); m_ = min(len(y), N - i); sch[i:i + m_] += (y[:m_]*g).astype(F4)
    T_ = np.arange(N)/SR; NACH = np.minimum(NACH, np.interp(T_, [t - w - .22, t - w - .06, t - .02, t], [1, .0, .0, 1]).astype(F4))
hz *= .62 + .38*duck; grund = mus*(.55 + .45*duck); fx *= .52 + .48*duck; b1 = lambda x: filt(x.mean(1), 300, 4000); q1 = b1(st); SATZ = sorted(Z.items(), key=lambda q: q[1]['a'])
def senke(x, ziel, tief):   # je Satz so weit absenken, dass die Stimme ziel dB darueber liegt
    q2 = b1(x); gk = np.ones(N//480 + 1); tk = np.arange(len(gk))*.01
    for k, z in SATZ:
        a, b = int(z['a']*SR), int(z['b']*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .25, z['a'] - .02, z['b'], z['b'] + .4], [1, g, g, 1]))
    x *= hoch(gk)[:, None]
senke(grund, 24, 14); senke(fx, 18, 16); senke(sum_, 16, 12); senke(hz, 9, 7); bg = (grund + fx + sum_ + hz)*NACH[:, None]; an = int(1.2*SR); bg[:an] *= np.linspace(.0, 1, an)[:, None]; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 28)
m = np.tanh(m*1.25)/1.25; n4 = int(.8*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m = m/max(1, np.abs(m).max()); sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT'); sch[-n4:] *= np.linspace(1, 0, n4)[:, None]; sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump([round(q[0], 3) for q in SCHRECK], open(B + '/schreck.json', 'w'))
# ---------------------------------------------------------------- Pruefung
print('Stimme %.1f dB, Musik %.1f, Geraeusche %.1f, Spitze %.2f, Laenge %.2f' % (nl(st), nl(mus), nl(fx), np.abs(m).max(), len(m)/SR)); s2 = b1(bg); A = [(k, nl(q1[int(z['a']*SR):int(z['b']*SR)]) - nl(s2[int(z['a']*SR):int(z['b']*SR)]), z) for k, z in SATZ]
print('Saetze mit weniger als 16 dB Abstand:', ' | '.join(f"{k} {d:.0f} dB ({z['a']:.0f}s)" for k, d, z in A if d < 16) or 'keine'); stimme = np.median([nl(st[int(z['a']*SR):int(z['b']*SR)]) for _, z in SATZ]); w = SR//2; frei = [(i/2, nl(bg[i*w:(i + 1)*w])) for i in range(N//w) if duck[i*w:(i + 1)*w].min() > .95]
print('Stimme im Satz %.1f dB; Pausen (halbe Sekunden): Mitte %.1f, still (unter -55) %d von %d' % (stimme, np.median([x for _, x in frei]), sum(x < -55 for _, x in frei), len(frei))); print('lauteste Pausen:', ' '.join(f'{t:.0f}s:{x:.0f}' for t, x in sorted(frei, key=lambda q: -q[1])[:14])); print('erste 15 s Hintergrund: %.1f dB' % nl(bg[:15*SR])); print(len(BENUTZT), 'Klaenge:', ' '.join(sorted(BENUTZT)))
