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
# Zwei Uhren: alle alten Zeiten bleiben gueltig; Neu(...) ist schon Filmzeit. I(NAME, l) = Sekunde l in einer eingefuegten Einstellung, nach(T, d) = d Sekunden Filmzeit spaeter
EIN = sorted(P.get('ein') or [], key=lambda q: q['bei'])
class Neu(float): pass
def N_(t): return t if isinstance(t, Neu) else Neu(t + sum(max(q['d'], q['bei'] - t) for q in EIN if q['bei'] < t - 1e-6))
def I(name, l=0.):
    o = 0
    for q in EIN:
        if q['name'] == name: return Neu(q['bei'] + o + l)
        o += q['d']
    raise SystemExit('Einschub fehlt: ' + name)
def nach(t, d): return Neu(N_(t) + d)
def altz(T):   # Filmzeit -> (alte Sekunde, Einschub oder None)
    o = 0
    for q in EIN:
        a = q['bei'] + o
        if T < a - 1e-6: break
        if T < a + q['d'] - 1e-6: return q['bei'], q['name']
        o += q['d']
    return T - o, None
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
EORT = dict(SUMMEN='haus', BRUELLEN='draussen', ABFAHRT='auto', TREPPE_HOCH='haus', TUER_ZU='zimmer', SCHRANK_REIN='zimmer', SCHRANK_RAUS='schrank', SEITLICH='zimmer', SPRUNG='draussen', TUER_BRICHT='draussen', AUSSTIEG='draussen', FENSTER_BRUCH='auto', WALDLAUF='draussen', BEIN_REIN='auto', GURT='auto', ANFAHRT='auto', AUTO_RAUS='bruecke', KAMPF='bruecke', RASEREI='bruecke', SPRUNG_HOCH='bruecke', STURZ='bruecke')
def szene(t): z, n = altz(N_(t)); return n or next((b['bild'] for b in reversed(P['bilder']) if b['a'] <= z + .01), '')
def wo(t): n = szene(t); return EORT.get(n) or ORT.get(n, 'draussen')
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
    i = int(N_(t)*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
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
_a, _b, _d = int(266.8*SR), int(271.40*SR), int(.08*SR); SPUR['e'][_a:_b - _d] = SPUR['e'][_a + _d:_b].copy(); SPUR['e'][_b - _d:_b] = 0   # Satz e52 0,08 s frueher, aus demselben Grund
def schmal(x, lo, hi, d=2.2): y = filt(x/np.abs(x).max(), lo, hi, 3); y = np.tanh(y*d)/d; return y*rms(x)/rms(y)*.92
# Satz beginnt genau auf der Grenze einer eingefuegten Szene: er gehoert dahinter (so stehen auch Bild und Untertitel)
az = lambda z: z['a'] + (1e-5 if any(abs(q['bei'] - z['a']) < 1e-6 for q in EIN) else 0)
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
    tr = [q['bei'] for q in EIN if z['a'] + .1 < q['bei'] < z['b'] - .1]
    if 'film' in z: leg(st, Neu(z['film'] - .04), x, g, pan, ort, nass)
    elif tr: c = int((tr[0] - z['a'] + .04)*SR); leg(st, z['a'] - .04, raute(x[:c], .001, .03), g, pan, ort, nass); leg(st, Neu(N_(tr[0] + .01) - .01), raute(x[c:], .03, .001), g, pan, ort, nass)
    else: leg(st, z['a'] - .04 if N_(z['a'] - .04) > N_(az(z)) - .05 else nach(az(z), -.04), x, g, pan, ort, nass)
ZF = {k: (float(N_(az(z))), float(N_(az(z))) + (z['b'] - z['a'] if not any(z['a'] + .1 < q['bei'] < z['b'] - .1 for q in EIN) else float(N_(z['b'])) - float(N_(az(z))))) for k, z in Z.items()}   # Filmzeiten der Saetze
for k, z in Z.items():
    if 'film' in z: ZF[k] = (z['film'], z['film'] + z['b'] - z['a'])
if P.get('zusatz'):   # neuer Satz in Filmzeit, Lautheit angeglichen wie in plan-mama.py
    sx_ = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f"{H}/{P['zusatz']['datei']}", '-af', 'highpass=f=70', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, F4)
    sq_ = np.concatenate([sx_[int(a*SR):int(b*SR)] for _, a, b in P['zusatz']['stuecke']]); sr_ = np.sqrt(np.mean(np.sort(sq_**2)[-len(sq_)//2:]))
    for n, (t, a, b) in enumerate(P['zusatz']['stuecke']): y = raute(np.tanh(sx_[int(a*SR):int(b*SR)]*.115/sr_*1.15)/1.15, .01, .03); leg(st, Neu(t), y); Z[f'seite{n}'] = dict(a=float(t), b=float(t + b - a), wer='e', text='Links und rechts'); ZF[f'seite{n}'] = (float(t), float(t + b - a))
h = st.mean(1)[::48]**2; n5 = np.hanning(121); h = np.sqrt(np.convolve(h, n5/n5.sum(), 'same')); duck = 1 - np.clip(h/.055, 0, 1); duck = np.interp(np.arange(N), np.arange(len(duck))*48, duck).astype(F4)[:, None]
# ---------------------------------------------------------------- Geraeusche
def G(t, x, g, pan=0, nass=1, ort=None): leg(fx, t, x, g, pan, ort or wo(max(0, t)), nass)
def schritt(t, boden, g, pan=0, hi=5000, nass=.8, tempo=1.):
    L = sorte(boden); i = _l[boden] = (_l.get(boden, -1) + 1 + (len(L) > 6 and _l.get(boden, 0) % 3 == 1)) % len(L); x = L[i]; tp = tempo*(1 + .04*((i*7) % 5 - 2)); x = np.interp(np.arange(0, len(x) - 1, tp), np.arange(len(x)), x); TR(t, filt(x, 60, hi), g*(1 + .1*((i*3) % 4 - 1.5)), pan, nass)
import glob, importlib; from schritte import einzeln, anschlag, treffer
def TR(t, x, g, pan=0, nass=1, ort=None): leg(fx, nach(t, -anschlag(x)), np.asarray(x, F4), g, pan, ort or wo(t), nass)   # der hoerbare Anschlag liegt genau auf t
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
    a, b = N_(a), N_(b); x = K(name, lo=lo, hi=hi, ein=0, aus=0); x = x/rms(x)*.25; x = x[int(von*SR):int((dauer or len(x)/SR)*SR)]; u = int(.8*SR); n = int((b - a)*SR); y = np.zeros(n + len(x), F4); i = q = 0
    while i < n:
        s = x[q:].copy(); c = min(u, len(s)//2); s[-c:] *= np.sqrt(np.linspace(1, 0, c)); s[:c] *= np.sqrt(np.linspace(0, 1, c)) if i else 1; y[i:i + len(s)] += s; i += len(s) - c; q = int(len(x)*.37)
    leg(fx if ziel is None else ziel, a, raute(y[:n], ein, aus), g, pan)
def schwelle(t0, t1, x, g, pan=0, nass=1): G(t0, x[:int((t1 - t0)*SR)], g, pan, nass)
# Kueche: Summen in Strophen, jedes Mal andere Reihenfolge; Pfanne
s0, s1 = alle('summen'); SU = [(0.3, 4.98), (5.7, 8.25), (8.9, 11.3), (11.9, 14.35), (14.85, 17.6)]; t = s0 + .05; i = 0
_su = K('summen', .3, 4.98, 90, 3200, ein=.03, aus=.12); _sn = np.arange(len(_su))/SR; _sk = np.interp(_sn, [0, 1.15, 1.6], [3.2, 3.2, 1]).astype(F4); leg(sum_, I('SUMMEN', .1), _su*(_sk if _su.ndim == 1 else _sk[:, None]), .062, .1, 'haus', 1.5); t = s0 - 1.2 + 4.68 + .62   # erst summt sie allein, dann leiser unter dem Satz
for j in [1, 2, 3, 4, 2, 0, 4, 1, 3, 0, 2]:
    a, b = SU[j]; b = min(b, a + s1 - t)
    if b - a < .15: break
    nah = np.interp(t, [0, 11, 13, 37, 38], [.062, .062, .085, .092, .110]); leg(sum_, t, K('summen', a, b, 90, 3200, ein=.03, aus=.05 if t + b - a > s1 - .02 else .12), nah, .1, 'haus', 1.5); t += b - a + (.62, .8, .55)[i % 3]; i += 1
# kein Teppich: nah und hell nur, wo man sie sieht; sonst leise und dumpf von unten, bei den Handybildern fast weg, hinter der Zimmertuer nur ein Rest
(p0, p1), (p2, p3) = EV['pfanne']; PF = [(p0, .024, 4600), (za('e2') - .2, .007, 1500), (za('e4'), .011, 2200), (za('e5') - .2, .004, 1100), (za('e8'), .010, 2000), (za('e12') - .1, .030, 5000), (zb('e12') + .3, .010, 2000), (za('e13') - .2, .004, 1100), (za('wesen3') - .2, .010, 2000), (za('e19'), .005, 1300), (e('tuer_knall'), .005, 700), (p1, 0, 0), (p2 - 1.05, .034, 2600), (za('e28') + .3, .016, 1500), (p3 - 2.5, .007, 1000), (p3, 0, 0)]
for n, ((a, g, hi), (b, _, _)) in enumerate(zip(PF, PF[1:])):
    if g: flaeche(max(0, a - .15), b + (.15 if b not in (p1, p3) else 0), 'pfanne', g, 180, hi, .8 + (n*3.1) % 12, .3 if n else .8, .10 if b == p1 else .3 if b != p3 else 1.5, .12)
G(za('e12') + 2.0, K('pfanne', .4, 1.4, 180, 5200, ein=.05, aus=.4), .10, .1)
for n, t in enumerate(alle('treppe_schritte')): G(t, K('diele_knarrt', *((0, .7) if n % 2 else (.85, 1.35)), hi=3500, aus=.2), .07, .05); tritt(t, 'holz', .06, 0, 1800)
for t in alle('vibrieren'): G(t, K('handy_vibriert', .1, .42, aus=.05), .26, .1, .4); G(t + .38, K('handy_vibriert', .55, .87, aus=.05), .24, .1, .4)
G(e('foto', 0, -.05), K('sog_schnitt_2', 0, 2.2, hi=2500, aus=1), .09); G(e('foto'), schlag(46, 1.6, .05), .16)
# Sie dreht sich, sie rennt
G(e('gesicht_dreht', 0, .2), K('stoff', .4, 1.5), .09); G(e('gesicht_dreht', 1, -.3), K('koerper_faellt_4', 0, .3, 400, 4000, tempo=1.5), .05); schwelle(65.6, 69.2, K('turm_eisen_knarrt', 0, 3, 120, 1800, tempo=.72, aus=.4), .13); schwelle(e('maul1'), e('maul1', 1), K('tuer_knarrt', .4, 4, 200, 2600, tempo=.72, aus=.4), .20); laut_w(66.9, 'monster-zombie_ruhig', .15, tempo=.86); laut_w(70.7, 'monster-zombie_ruhig_2', .22, tempo=.80, d=2.6)
for n, t in enumerate((66.35, 67.5, 68.7, 69.85, 71.0, 72.1)): G(t + .3, K('knochen_brechen_1', .05 + .3*(n % 3), .35 + .3*(n % 3), 200, 3500, tempo=.9, aus=.12), .05 + .012*n)
G(e('rennt_los', 0, -.05), schlag(42, 1.6, .3), .34)
for n in range(int((e('kind_rennt', 1) - e('kind_rennt'))/.23)): tritt(e('kind_rennt') + n*.23, 'holz', .13, .05, 4000, .6)
G(e('tuer_auf_kind'), K('klinke_1'), .22, .1); TR(e('tuer_knall'), K('tuer_knallt', .25), .80, 0, 1.2); G(e('tuer_knall'), schlag(48, 1.2, .3), .36)
for n, t in enumerate((.9, 2.2)): G(e('tuer_knall', 0, t), K('atem_frau', *((.1, .9) if n else (1.5, 2.2)), 300, 4500, tempo=1.25), .05, 0, .2)      # eigener Atem, dann nichts
schwelle(e('klinke'), e('klinke', 1), K('klinke_ruettelt', 0, 1.6, hi=3500, aus=.2), .20)
for a, b, von in ((0, 1.9, .5), (3.1, 5.0, 2.6), (10.9, 12.6, 5.0), (14.0, 16.0, 3.2), (17.6, 19.0, 1.0), (21.3, 23.0, 4.4)): G(e('kratzen', 0, a), K('kratzen_1', von, von + b - a, 200, 2600, ein=.1, aus=.25), .10 if a < 10 or a > 21 else .055, -.15)
G(92.55, K('tuer_knarrt', .4, 1.55, 200, 5000, ein=.05, aus=.25), .40, .35); schwelle(e('schrank_knarrt'), e('schrank_knarrt', 1) + .3, K('tuer_knarrt', 2.4, 4.4, aus=.4), .32, .2); G(e('hand_winkt', 0, -.3), K('stoff', 1.0, 1.9), .06, .2)
# Im Schrank
G(106.78, K('tuer_zu', hi=1800), .12, -.1)
# Herz, das auch auf dem Handy zu hoeren ist: einzelne Schlaege aus herzschlag_handy (langsam) und herzrasen_handy (schnell), Anschlag genau auf dem Takt
_hl = [K('herzschlag_handy', t - .06, t + .52, ein=.01, aus=.16) for t in (1.18, 2.10, 3.02, 3.92, 4.90)]; _hs = [K('herzrasen_handy', t - .05, t + .33, ein=.01, aus=.10) for t in (.12, .58, 1.50, 1.94, 3.36, 3.86, 4.32, 4.76)]
def herz(a, b, g0, g1, bpm0, bpm1):   # echter Doppelschlag, wird lauter und schneller
    a, b = N_(a), N_(b); t = a; n = 0; TAKT.append([])
    while t < b: q = (t - a)/(b - a); bpm = bpm0 + (bpm1 - bpm0)*q; L_ = _hl if bpm < 112 else _hs; leg(hz, Neu(t - .05), L_[n*3 % len(L_)], HERZ*(g0 + (g1 - g0)*q)); TAKT[-1].append(t); t += 60/bpm; n += 1
HERZ = 1.5; TAKT = []
for h_ in ((49.5, 61.4, .10, .20, 70, 92), (61.8, 73.5, .20, .42, 92, 142), (74.9, 79.2, .34, .40, 150, 160), (79.7, 93.4, .46, .20, 138, 88), (93.8, 107, .16, .20, 88, 100), (107.4, 125, .34, .24, 118, 104), (125, 137, .22, .34, 104, 128), (137.1, 143.55, .34, .50, 128, 156), (143.6, 157.8, .40, .46, 150, 152), (159.9, 172.2, .44, .36, 146, 128), (172.6, I('SPRUNG', .9), .38, .50, 134, 158), (186.9, 207.5, .34, .20, 132, 96), (208, I('TUER_BRICHT', 2.3), .22, .34, 96, 126), (215.2, 228, .40, .44, 140, 156), (244.4, 257, .18, .34, 100, 136), (258.2, 270.9, .36, .30, 146, 126), (271.8, 291, .50, .44, 146, 132), (291.6, 304, .32, .28, 140, 128), (311, 344, .20, .44, 88, 146), (345, 361, .44, .40, 146, 138), (361, 374, .50, .46, 150, 136), (416, 428, .16, .34, 100, 138), (453.7, 470, .22, .34, 104, 126), (470, 482, .34, .40, 126, 140), (498.6, 509.6, .48, .64, 128, 160), (514.6, 518.0, .34, .26, 118, 96), (529.6, 544.5, .60, .74, 130, 150)): herz(*h_)
for a, von, g in ((-.4, .1, .05), (3.4, 2.9, .04), (6.6, 4.8, .045)): G(e('herz', 0, a), K('atem_frau', von, von + 1.1, 200, 4000, tempo=1.1), g, -.15, .3)
for n, t in enumerate(alle('schritte_treppe_runter')): G(t, K('schritte_treppe', *((4.2, 4.6), (5.0, 5.4), (6.2, 6.7), (12.5, 12.95))[n % 4], hi=700, aus=.15), .20 - .02*n, -.2, 1.5, 'haus')
G(e('haustuer_auf'), K('tuer_knarrt', 2.5, 4.4, hi=900, aus=.4), .22, -.2, 1.5, 'haus'); G(e('haustuer_auf', 0, 1.5), K('tuer_zu', hi=700), .16, -.2, 1.5, 'haus')
schwelle(e('hals'), e('hals', 1), K('turm_eisen_knarrt', 0, 2.4, 120, 1800, tempo=.8, aus=.3), .13, 0); G(e('hals', 0, .1), K('stoff', .8, 2.4, tempo=.9), .20); schwelle(e('maul2'), e('maul2', 1), K('tuer_knarrt', .3, 4, 200, 2400, tempo=.66, aus=.4), .26); laut_w(139.4, 'monster-zombie_ruhig', .24, tempo=.78, d=3.4)
G(136.15, K('gesicht_verformt_1', 0, None, ein=.02, aus=.4), .32, .1, .6)
for n, t in enumerate((136.2, 136.55, 136.85, 137.15, 137.5, 137.95, 138.3, 138.75, 139.1, 139.5)): G(t, K('knochen_brechen_%d' % (n % 2 + 1), .05 + .35*(n % 3), .40 + .35*(n % 3), 150, 4200, aus=.15), .13, .1)
G(141.3, K('schreck_schlag_1', .0, 2.2, aus=1.4), .20); G(141.3, K('schrei_verzerrt_2', 0, 1.6, 200, 4000, tempo=.8, aus=.8), .13)
G(e('raus'), K('schrei_verzerrt_1', 0, 2.0, aus=.6), .30); G(e('raus'), K('geigen_reissen_2', 0, 1.8, aus=.7), .22); G(e('raus', 0, .15), K('stoff', 0, 1.2), .14); G(e('raus', 0, .5), K('koerper_faellt_1'), .22)
G(e('schrank_knall'), K('tuer_knallt', tempo=1.12), .60); G(e('schrank_knall'), schlag(58, .9, .3), .26)
for n in range(5): G(e('finger', 0, .1 + .33*n), K('kratzen_1', .4 + 1.3*n, .75 + 1.3*n, 300, 3500, ein=.02, aus=.12), .15, -.2 + .1*n); G(e('finger', 0, .14 + .33*n), K('diele_knarrt', .85, 1.2, tempo=1.3 + .06*n), .10, -.2 + .1*n)
for n, t in enumerate(alle('stoesse')): G(t, K('schlaege_schrank', *((.8, 1.08), (1.1, 1.4), (1.4, 1.7), (1.8, 2.3))[n % 4], aus=.08), .34 + .07*n); G(t, schlag(60, .5, .2), .16 + .03*n)
G(e('schrank_auf'), K('fluegeltuer_knallt', .38, 2.4, aus=.6, tempo=1.1), .55); G(e('sturz'), K('koerper_faellt_2'), .42); G(e('sturz'), schlag(66, .5, .1), .18)
k0, k1 = alle('klettert')
for n, (f, nm, a, b, g) in enumerate(((0, 'diele_knarrt', .1, .75, .20), (.14, 'kratzen_1', 5.9, 6.9, .16), (.36, 'tuer_knarrt', 2.8, 4.2, .20), (.45, 'schritt_holz_1', 0, .5, .24), (.62, 'diele_knarrt', .85, 1.35, .20), (.80, 'schritt_holz_4', 0, .5, .26), (.86, 'stoff', .9, 2.2, .10))): G(k0 + f*(k1 - k0), K(nm, a, b, hi=3600, aus=.2), g, .1)
G(k0 + .4, K('atem_mann', 0, 2.6, hi=2400, tempo=.7, aus=.6), .10); G(k1 - .6, K('atem_frau', 3.0, 5.0, hi=2600, tempo=.62, aus=.6), .13)
for t in alle('zurueck_schritte'): tritt(t, 'holz', .10, 0, 3200, .5)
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
G(e('fenster_auf', 0, -.1), K('fenster_auf', 1.0, 2.0, aus=.25), .24, .1); G(e('fenster_auf', 0, .75), K('fluegeltuer_knallt', .38, .9, aus=.2, tempo=1.3), .12, .1); pass
so, s1_ = alle('schreien_oben')
for a, i, tp, d, g in ((0, 1, 1.18, 1.5, .085), (2.0, 0, 1.0, 2.6, .095), (5.2, 1, .92, 3.0, .085)): bruell(so + a, i, g, 900, tp, min(d, s1_ - so - a), -.2, 2.4)
for a in (0, 1.05, 2.0): G(e('schreien_oben', 0, 5.0 + a), K('schaufel_erde_2' if a else 'stoff', 0, .8, hi=2400, aus=.3), .08)
for n, t in enumerate(alle('tippen')): TR(t, K('taste_rekorder_1' if n % 2 else 'alltag-klick_trocken', 0, .3, 700, 6000), .15, .1, .2)
G(196.30, K('stoff', .8, 1.1, 1200, 6000, ein=.05, aus=.15), .05, .1, .2); TR(196.84, K('alltag-klick_trocken', 0, .3, 700, 6000), .13, .1, .2); TR(I('RUFEN', .26), K('alltag-klick_trocken', 0, .3, 600, 6000), .16, .1, .2)   # Wischen, Telefon, gruener Hoerer
schwelle(I('RUFEN', .38), e('klingelt', 1), K('freiton_1', .2, 2.2, 350, 3100, aus=.05), .06, .12, .3); G(e('abgehoben'), K('hoerer_ab', 0, .3, 350, 3100), .06, .12, .3)
# Das Doppelwesen kommt
bruell(e('bruellen'), 0, .40, 2400, .80, 3.8, 0, 2.2)   # erst gut 1,5 s allein, dann leiser unter dem Satz
for n, t in enumerate(alle('poltern')): G(t, K('koerper_faellt_%d' % (1, 2, 4)[n % 3], hi=700), .30 + .05*n, 0, 1.8); G(t, schlag(48 + 3*(n % 2), .5, .05), .18 + .03*n)
G(e('haustuer_knall', 0, .06), K('glas_zerbricht_1'), .30, .2); G(e('haustuer_knall', 0, .5), K('schlaege_schrank', 1.4, 2.6, 200, 4000), .14, -.2)
for n in range(3): G(e('haustuer_knall', 0, 4.6 + .35*n + .1*(n % 2)), K('kratzen_1', 1 + n, 1.3 + n, 500, 4500, ein=.02), .08, .1*n - .1)
bruell(e('doppel_rennt', 1, -1.6), 1, .22, 4500, .85, 1.8); G(e('handy_faellt', 0, -.2), K('stoff', 1.5, 2.1), .08); G(e('handy_liegt'), K('koerper_faellt_4', 0, .25, 300, 3500, tempo=1.7), .16)
# Polizei: Sirene kurz und fern, Schuesse gedaempft
s, t = alle('sirene'); L = K('polizei_fern_3', 0, None, 250, 1900); n = int((min(t, e('schuesse') + .4) - s)*SR); q = np.linspace(0, 1, n); leg(fx, s, raute(L[:n]*np.interp(q, [0, .3, .6, 1], [.15, .8, .7, .05]).astype(F4), .8, .6), .14, -.2)
G(e('bremsen', 0, -.35), K('reifen', 2.6, 4.3, hi=3600, ein=.2, aus=.12), .22, -.25)
for n, t in enumerate(alle('schuesse')): schuss(t, .25, 3400, -.3 + .15*(n % 3))
bruell(e('schuesse', 5), 0, .15, 3500, .85, 2.4, .1); G(e('schuesse', 8, .15), K('schlaege_schrank', .8, 2.2, hi=1500), .16, .2); bruell(e('schuesse', 11), 1, .12, 2500, .8, 2.2, .1)
for a in (-3.6, -2.5, -1.3): G(e('gehoben', 0, a), K('schaufel_erde_%d' % (3 + (a > -3)), 0, .5, hi=2200, aus=.2), .07)
G(e('gehoben'), K('stoff', 0, 1.5), .14); G(e('wagentuer'), K('autotuer_2'), .34, .1, .8)
# Fahrt: tiefer Motor nur im Wagen, unter den Stimmen kaum da
def motor(a, b, g, hi=260, von=0, ein=.5, aus=.6): flaeche(a, b, 'auto_innen', g, 35, hi, von, ein, aus)
motor(I('ABFAHRT', 3.25), e('bremst', 0, .4), .050); G(I('ABFAHRT', 3.1), K('motor_start_1', .4, 3.0, hi=1400, aus=1.2), .19)
G(e('hocke'), K('atem_mann', 0, 1.3, hi=900, tempo=.75), .05); G(e('springt'), schlag(70, .4, .05), .10); G(e('springt', 0, .1), K('wind', 6, 7.0, 150, 1100, ein=.5, aus=.1), .12)
G(e('dach_knall'), K('blech', .95, 1.9, aus=.4), .70); G(e('dach_knall'), schlag(44, 1.4, .3), .42)
s, t = alle('schlingern'); G(s, K('reifen', 1.6, 4.4, hi=3000, aus=.2), .22, -.3); G(s + 3.1, K('reifen', 2.3, 4.3, hi=2600, tempo=1.12, aus=.2), .20, .3)
for a, w in ((.9, 2.4), (2.4, 3.45), (4.3, 2.4)): G(s + a, K('blech', w, w + .5, aus=.15), .20, .1)
for n, t in enumerate(alle('deckenschuesse')): schuss(t, .50, 4200, .15, .8)
kr = e('krallen')
spitze = lambda x: x/max(np.abs(x).max(), .03)
for n, (a, w) in enumerate(((0, .97), (.42, 3.43), (.95, 4.35))): G(kr + a, spitze(K('blech', w, w + (.75 if n == 2 else .4), aus=.1, tempo=(1.3, .96, .92)[n])), (.32, .24, .28)[n], -.25 + .2*n); G(kr + a, schlag(64, .35, .3), .18)
for n, t in enumerate(alle('schuss_dach')): schuss(t, .55, 4800, 0, .8)
s, t = alle('bremst'); G(s, K('reifen', 4.25 - (t - s), 4.3, hi=3200, ein=.15, aus=.06), .30); G(e('steht'), schlag(58, .6, .1), .16); G(e('tuer_auf_raus'), K('autotuer_4'), .30, .2)
# Unter dem Wagen: der Motor brummt, sonst Stille
s, t = alle('motor_laeuft'); flaeche(s, t, 'auto_innen', .034, 35, 170, 6, 1.0, .5)
for a in (0, .8, 1.5): G(e('kind_unter', 0, a), K('schaufel_erde_%d' % (1 + int(a*2) % 4), 0, .6, hi=2400, aus=.2), .11)
for t in alle('schuesse_draussen'): schuss(t, .28, 1900, .2, 1)
# Der Polizist dreht sich um und rennt weg, das Wesen springt auf und hinterher
G(e('jagt', 0, .55), K('koerper_faellt_2', hi=1500), .16, .15)
for n, t in enumerate(alle('schuesse_wald') + [e('letzter_schuss')]): schuss(t, .15 - .02*n, 1000, .45, 3)
# Sie kommt: ein Fuss schlurft, einer tritt auf
for n, t in enumerate((e('kralle1'), e('kralle2'))): G(t - .75, K('diele_knarrt', .1, .6, 200, 3000, tempo=1.25), .10, .1); G(t - .38, K('tuer_knarrt', 3.0, 3.5, 200, 3000, tempo=1.2), .10, .1); G(t, K('diele_knarrt', .88, 1.3, 200, 4200, tempo=1.1 + .1*n), .26, .1)
for t, g, q in ((e('kralle_faellt'), .11, .8), (339.7, .09, .92)): G(t, K('schluessel_faellt', 1.14, 1.75, 500, 3200, tempo=q, aus=.3), g, .1)   # die Krallen fallen auf den Asphalt (Aufnahme hat vorn 1,15 s Stille)
s, t = alle('gesicht_rutscht'); G(s, K('stoff', .3, 1.4, 100, 1500, tempo=.62), .13); s, t = alle('gesicht_hoch'); G(s, K('stoff', 1.2, 2.2, 100, 1900, tempo=.75), .14); G(t - .1, K('diele_knarrt', .9, 1.15, 200, 2500, tempo=1.5), .08)
G(e('bueckt'), K('diele_knarrt', 0, .8, 120, 1800, tempo=.75), .11); G(e('bueckt', 0, .4), K('atem_mann', 0, 2.4, hi=2000, tempo=.75, aus=.5), .09); G(e('legt_sich', 0, .5), K('koerper_faellt_2', hi=1600), .18); G(e('legt_sich', 0, .2), K('stoff', 0, 1.4), .09)
for t in np.arange(e('schuss_ablenkung'), e('schuss_ablenkung', 1), .75): schuss(t, .20, 1500, .4, 2)
# Er faehrt selbst
motor(373.6, e('gas', 0, .4), .024, 230, 3, .8, .5)   # Wagen laeuft im Stand, waehrend der Junge sich hinuebersetzt und das Bein hereinholt (sonst Tonloch bei 7:05)
G(e('gas'), K('motor_start_2', .3, 3.4, hi=1500, aus=1.4), .20); G(e('los'), K('reifen', 3.0, 4.1, hi=2600, ein=.05, aus=.3), .20); bruell(e('los', 0, .9), 0, .10, 900, .8, 1.8, 0, 2); s, t = alle('wagen2'); motor(s + .5, e('bremst2', 1), .044, 240, 9)
for n, t in enumerate(alle('funk')): G(t, K('funk_%d' % (n % 4 + 1), .55, None, 400, 3400), .10, .2, .3)
for a, d in ((0, 1.1), (.75, 1.15)): G(e('rutscht', 0, a), K('reifen', 3.1, 4.2, hi=1900, ein=.15, aus=.2, tempo=d), .13, -.3 + a*.7)
for a in (.9, 2.3, 3.6): G(e('rennt_neben', 0, a), K('schlaege_schrank', .8 + .3*int(a), 1.05 + .3*int(a), 200, 1600), .10, .65)
G(e('vollgas'), K('motor_start_3', .5, 3.6, hi=1100, ein=.4, aus=1.5), .15)
for t in alle('funk_schuesse'): G(t, K('schuesse', .36, .75, 420, 2800, ein=.001, aus=.12, tempo=1.05), .16, .2, .3)
for n in range(4): G(e('bruecke_auf', 0, .4 + n*.62), schlag(80, .22, .1), .10, -.2 + .4*(n % 2))   # Fugen der Fahrbahn
s, t = alle('bremst2'); G(s, K('reifen', 4.3 - (t - s), 4.3, hi=3200, ein=.2, aus=.06, tempo=1), .30); G(e('steht2'), schlag(56, .6, .1), .16)
# Bruecke
S = alle('schlaegt_metall')
for n, t in enumerate(S): G(t, K('bruecke', .06, 3.2, hi=5200 if n % 2 else 3600, ein=.001, aus=1.4, tempo=(1, 1.07, .95, 1.03)[n % 4]), .36*(.8, 1, .88)[n % 3], (-.25, .2, 0)[n % 3])
s, t = alle('bruecke_droehnt'); flaeche(s, t, 'bruecke', .030, 60, 420, 1.0, 1.6, 1.8, dauer=8); pass
G(e('umarmt'), K('stoff', 0, 1.8), .13, 0, .4)
bruell(e('kommt', 1, -1.7), 1, .22, 4200, .86, 1.9)
for n, t in enumerate(alle('schuesse_bruecke') + alle('schuesse3') + alle('schuesse4')): schuss(t, .30, 3200, -.35 + .2*(n % 4), 1.6)
# ================================================================ Neu: jeder Bodenkontakt aus dem Bild (kontakte.json aus film/mama-spuren.js + mama-kontakte.py)
KON = json.load(open(B + '/kontakte.json')); _s = {}; _l = {}
MUSTER = {'holz': ['schritt_holz_*', 'schritte_holz'], 'stein': ['schritt_stein_*', 'schritte_flur', 'alltag-schritte_stein*'], 'kies': ['schritt_kies_1', 'schritt_kies_3'], 'gras': ['alltag-schritte_gras'], 'treppe': ['schritte_treppe', 'alltag-schritte_treppe*'], 'metall': ['turm_schritt_eisen']}
def sorte(n):
    if n not in _s:
        L = []
        for m in MUSTER[n]:
            for d in KD:
                for f in sorted(glob.glob(f'{d}/{m}.ogg') + glob.glob(f'{d}/{m}.mp3')):
                    y, r = sf.read(f, dtype='float32'); y = y.mean(1) if y.ndim > 1 else y; y = np.interp(np.arange(0, len(y), r/SR), np.arange(len(y)), y) if r != SR else y; BENUTZT.add(os.path.basename(f)[:-4]); L += einzeln(y.astype(float))
        if n == 'gras':   # weiche Schritte lassen sich nicht von selbst trennen: Stellen von Hand, etwas Erde darunter
            for t in (1.50, 2.44, 4.00, 5.00, 6.12, 7.00): x = K('alltag-schritte_gras', t - .10, t + .32, 80, 9000, ein=.03, aus=.14); L.append(x)
            for k in (1, 2, 3, 4): x = K('schritt_kies_%d' % k, 0, .35, 60, 1500, aus=.12); L.append(x)
        assert len(L) >= 3, n; _s[n] = [x/np.abs(x).max() for x in L]
    return _s[n]
def boden_von(sz, wer, T):
    z, n = altz(T)
    if sz in ('HAUSTUER', 'DOPPEL') and z < 217.6: return 'holz'
    if 186 < z < 242 and sz not in ('BLAULICHT', 'AUSSTIEG'): return 'gras'
    if sz == 'AUSSTIEG': return 'kies'
    if sz in ('WALDRAND', 'WALDLAUF') and wer != 'k': return 'kies' if n is None and z < 306 else 'gras'
    if sz == 'WALD_NEBEN' or 422 <= z < 432: return 'gras'
    if sz in ('TREPPE_HOCH',): return 'treppe'
    return 'holz' if z < 186 else 'stein'
IM_WAGEN = lambda z: 243.4 < z < 292.4 or 375 < z < 468.9
for T, wer, gl, sz, weit, pan, wucht in KON:
    T = Neu(T); z, n = altz(T); bo = boden_von(sz, wer, T); wild = wer == 'doppel'; hand = gl.endswith('H'); innen = IM_WAGEN(z) and n not in ('AUTO_RAUS',)
    if n == 'BEIN_REIN' or innen and not wild: continue
    nah = min(1.25, (2.6/max(1., weit))**.85); hi = (1500 if innen else 6000)/(1 + weit/14); g = (.30 if wild else .20 if wer.startswith('falsch') else .10)*nah*(.55 + .6*wucht)*(.75 if innen else 1)
    if g < .008: continue
    schritt(T, bo, g, pan*.8, hi, .8 if not innen else .4, .84 if wild else .93 if wer.startswith('falsch') else 1.)
    if wild: G(T, schlag(58 + 6*hand, .30, .12), g*.55, pan*.6, .3)
    if wild and hand and bo in ('stein', 'holz', 'treppe') and g > .03: j = _l['kr'] = _l.get('kr', 0) + 1; G(T, K('kratzen_1', (j*.83) % 6, (j*.83) % 6 + .14, 700, min(5200, hi*1.6), ein=.004, aus=.09, tempo=1.15), g*.42, pan*.8, .5)
    if wer.startswith('falsch') and sz == 'TREPPE_HOCH' and gl == 'LF': G(T, K('diele_knarrt', .85, 1.25, 150, 3000, tempo=1.1, aus=.15), .09*nah, pan*.5)
# Laute des rennenden Wesens: Lautstaerke und Seite folgen Bild fuer Bild seiner Entfernung
SPUR_ = json.load(open(B + '/spuren.json')); WEG = {}
for n_, sz, c, f in SPUR_:
    if c and 'doppel' in f and f['doppel'][4]: h_ = np.array(f['doppel'][4]) - np.array(c[:3]); w_ = float(np.linalg.norm(h_)); WEG[n_] = (w_, float(np.clip((h_[0]*c[3] + h_[2]*c[4])/max(w_, .6), -1, 1)))
def jagdlaut(a, b, g, von=0, hi=6000, nahbei=3.0, name='jagdlaute'):
    a, b = N_(a), N_(b); x = K(name, lo=60, hi=hi, ein=0, aus=0); x = x[:int(10.6*SR)] if name == 'jagdlaute' else x; x = x/rms(x)*.25; m = int((b - a)*SR); u = int(.5*SR); y = np.zeros(m + len(x), F4); i = 0; q = int(von*SR)
    while i < m: s_ = x[q:].copy(); s_[:u] *= np.sqrt(np.linspace(0, 1, u)); s_[-u:] *= np.sqrt(np.linspace(1, 0, u)); y[i:i + len(s_)] += s_; i += len(s_) - u; q = 0
    y = y[:m]; k = np.arange(m)/SR + a; b_ = np.arange(int(a*30), int(b*30) + 2); d = [WEG.get(int(j)) for j in b_]; letzt = next((v for v in d if v), (6., 0.)); D_ = []
    for v in d: letzt = v or letzt; D_.append(letzt)
    gn = np.interp(k*30, b_, [min(1.4, (nahbei/max(1., v[0]))**1.1) for v in D_]); pn = np.interp(k*30, b_, [v[1]*.75 for v in D_]); y = raute(y*gn, .25, .35); w = np.stack([y*np.sqrt((1 - pn)/2)*1.414, y*np.sqrt((1 + pn)/2)*1.414], 1)*g; i = int(a*SR); fx[i:i + m] += w[:max(0, N - i)].astype(F4)
jagdlaut(e('doppel_rennt'), e('doppel_rennt', 1), .30, 0); jagdlaut(I('ABFAHRT', 3.6), 254.4, .34, 3, 2400, 4.5); jagdlaut(302.4, 307.6, .26, 6, 4200); jagdlaut(420.9, 431.2, .30, 1.5, 2200, 3.5); jagdlaut(505.0, nach(I('KAMPF', 0), 1.0), .34, 4)
# ---------------------------------------------------------------- Haus: Treppe, Tuer, Schrank, Seitschritte
for l in (.45, .95): schritt(I('TREPPE_HOCH', l/1.3), 'holz', .10)
for l in (1.45, 1.75, 2.05, 2.35): schritt(I('TREPPE_HOCH', l/1.3), 'holz', .13)
schwelle(I('TREPPE_HOCH', .7), I('TREPPE_HOCH', 2.0), K('monster-zombie_angriff', 0, 1.6, 90, 5000, tempo=.95, aus=.2), .22)
TZ = lambda m: .4 + (m - 1.10)/1.9 if m < 1.5 else .61 + (m - 1.5)/1.25   # dieselbe Uhr wie tuerUhr in mama-teil1.js: Bewegungszeit -> Zeit der Einstellung
TR(I('TUER_ZU', .17), K('schluessel_dreht', 1.05, 1.3, 300, 8000), .20, -.05, .5); TR(I('TUER_ZU', .40), K('schluessel_dreht', 1.95, 2.35, 200, 8000), .42, -.05, .6); TR(I('TUER_ZU', .60), K('riegel_1', .8), .50, 0, .8)
for i, m in enumerate((.35, 1.0, 1.95, 2.55, 3.35, 3.95, 4.5, 5.35)):
    if m < 1.5: continue
    l = TZ(m); TR(I('TUER_ZU', l), K('faust_tuer_%d' % (1 + i % 5), 0, .45, 50, 3400, aus=.15), .34 + .03*i, -.05*(-1)**i, 1.1); TR(I('TUER_ZU', l), K('koerper_faellt_%d' % (1, 2, 4)[i % 3], 0, .5, hi=900), .20 + .02*i); G(I('TUER_ZU', l), schlag(52, .6, .15), .20 + .02*i)
    G(I('TUER_ZU', l + .06), K('diele_knarrt', (.0, .85)[i % 2], (.5, 1.3)[i % 2], 200, 3600, tempo=1.15, aus=.15), .10); G(I('TUER_ZU', l + .03), K('klinke_ruettelt', .1*i, .1*i + .22, 400, 4500, aus=.08), .10, .1)
for m in (3.86, 4.42): schritt(I('TUER_ZU', TZ(m)), 'holz', .09)
G(I('TUER_ZU', TZ(1.7)), K('stoff', .4, 1.4), .09); G(I('TUER_ZU', TZ(2.75)), K('stoff', 0, 1.0), .11); jagd_ = K('monster-zombie_ruhig_2', 0, 3.6, 80, 1100, tempo=.9, aus=.6); G(I('TUER_ZU', .5), jagd_, .20, -.05, 1.4)
G(I('SCHRANK_REIN', .52), K('alltag-treffer_tief', 0, .3, hi=2200), .06, .3); G(I('SCHRANK_REIN', 2.45), K('tuer_knarrt', 2.6, 3.4, 200, 3000, aus=.25), .11, .25); G(I('SCHRANK_REIN', 3.22), K('tuer_zu', hi=1600), .07, .2); G(I('SCHRANK_REIN', 2.92), K('alltag-treffer_tief', 0, .3, hi=2200), .06, -.3); G(I('SCHRANK_REIN', 2.99), K('tuer_knarrt', .5, 1.3, 200, 2800, tempo=1.05, aus=.3), .11, -.3); G(I('SCHRANK_REIN', .75), K('tuer_knarrt', 1.4, 2.1, hi=2600, tempo=1.05, aus=.2), .13, .2)
for l, g in ((.30, .08), (.75, .08), (1.60, .15), (2.05, .15)): schritt(I('SCHRANK_REIN', l), 'holz', g, .05, 3000)
G(I('SCHRANK_REIN', 1.0), K('stoff', 0, 1.5), .11); G(I('SCHRANK_REIN', 1.7), K('vorhang_2', 0, 1.4, hi=3500), .08); G(I('SCHRANK_REIN', 2.5), K('alltag-stoff_jacke', 0, 1.0, 200, 3800), .10, -.2)
G(I('SCHRANK_RAUS', .75), K('alltag-stoff_jacke_2', 0, 1.0, 200, 3000), .07, .1); G(I('SCHRANK_RAUS', 1.25), K('tuer_knarrt', .5, 1.1, 200, 2400, tempo=.9, aus=.2), .10, .1); G(I('SCHRANK_RAUS', 1.02), K('alltag-treffer_tief', 0, .3, hi=2000), .05, -.2); G(I('SCHRANK_RAUS', 2.16), K('alltag-treffer_tief', 0, .3, hi=2200), .06, .1); G(I('SCHRANK_RAUS', 2.36), K('tuer_knarrt', 2.5, 3.0, 200, 2600, tempo=.95, aus=.2), .11, .1); G(I('SCHRANK_RAUS', 2.9), K('tuer_knarrt', 3.0, 3.9, 200, 2600, tempo=.95, aus=.4), .13, .1); G(I('SCHRANK_RAUS', 3.55), K('stoff', .3, 1.5), .08)
for l in (4.05, 4.60): schritt(I('SCHRANK_RAUS', l), 'holz', .11, .05, 3000); G(I('SCHRANK_RAUS', l + .03), K('diele_knarrt', .85, 1.2, 200, 2600, aus=.12), .06)
G(I('SCHRANK_RAUS', .3), K('atem_frau', .1, 1.4, 300, 4000, tempo=1.1), .05, 0, .2); laut_w(I('SCHRANK_RAUS', .2), 'monster-zombie_ruhig', .14, tempo=.72, d=3.2, hi=2600, pan=-.1)
TR(153.62, K('holz_frost_1', 0, .5, aus=.2), .34, .1); TR(153.63, K('biss_knacken_2', 0, .4, 300, 6000, aus=.15), .28, .1)   # die Lamelle bricht
SS = lambda s: Neu(N_(169.4) + s)   # gemeinsame Uhr der Seitschritte (wie S0 in web/mama-teil1.js)
for l in (.30, .80): schritt(SS(l), 'holz', .11, -.2)
for l in (3.10, 3.75, 6.75): schritt(SS(l), 'holz', .11, .2)
for l, p_ in ((1.41, -.1), (1.73, -.1), (2.03, -.2), (2.35, -.2), (4.39, 0), (4.71, 0), (5.01, .1), (5.33, .1), (7.01, .1), (7.33, .1)): tritt(SS(l), 'holz', .10, p_, 3200, .5)
laut_w(SS(2.3), 'monster-zombie_ruhig_2', .20, tempo=.88, d=2.2); laut_w(SS(5.3), 'monster-zombie_ruhig', .19, tempo=.80, d=2.0); G(SS(3.95), K('knochen_brechen_1', .05, .4, 200, 4500, aus=.12), .10, -.1)
KNACK = [(0, 'biss_knacken_1', .47, .80, 250, 11000, .95), (.012, 'biss_knacken_4', .37, .62, 700, 12000, .75), (.075, 'biss_knacken_3', .30, .52, 400, 11000, .60), (.02, 'knochen_brechen_2', 1.12, 1.32, 200, 9000, .50), (.17, 'knochen_brechen_1', 2.25, 2.45, 300, 9000, .32)]
# Sprung aus dem Fenster: Stoff, Luft, Aufprall, das Bein bricht
G(186.10, K('stoff', .8, 1.5), .13); G(186.42, K('stoff', 0, .8, tempo=1.2), .16); G(186.44, K('wind', 6, 7.0, 150, 2600, ein=.12, aus=.10, tempo=1.7), .24); G(186.46, K('erschrecken_2', 0, .7, 200, 5000), .10, 0, .3)
# (Ali: das Knacken muss laut und klar ueber Aufprall und Musik liegen) eigene Spur kna, alles andere taucht kurz weg
TR(I('SPRUNG', .18), K('koerper_faellt_1'), .46, 0, .8); G(I('SPRUNG', .18), schlag(54, .8, .2), .20); schritt(I('SPRUNG', .18), 'gras', .24)
kna = np.zeros((N, 2), F4); BRUCH = I('SPRUNG', .45)
for d, nm, a, b, lo, hi, g in KNACK: x = K(nm, a, b, lo, hi, ein=.002, aus=.10); x = x/np.abs(x).max(); leg(kna, nach(BRUCH, d - anschlag(x)), x, g*1.25, .05, 'draussen', .25)
TR(I('SPRUNG', 1.05), K('koerper_faellt_4', 0, .6, hi=2600), .26)
G(e('bein', 0, .2), K('stoff', 0, .7, hi=3500), .09, .1, .3)
# Haustuer: drei schwere Schlaege, Glas bekommt Risse, Holz splittert, kurz Ruhe
for i, l in enumerate((.25, .95, 1.60)): TR(I('TUER_BRICHT', l), K('tuer_knallt', hi=2600), .42 + .08*i, .1, 1.8); TR(I('TUER_BRICHT', l), K('effekt-holz_treffer', hi=4200), .30 + .06*i, .1, 1.4); G(I('TUER_BRICHT', l), schlag(44, 1.0, .2), .34 + .05*i); G(I('TUER_BRICHT', l + .03), K('klinke_ruettelt', .3*i, .3*i + .4, 300, 5000, aus=.1), .16, .1)
for l, g in ((.98, .10), (1.63, .18)): G(I('TUER_BRICHT', l), K('glas_zerbricht_2', 0, .45, 900, 7000, aus=.2), g, .15)
G(I('TUER_BRICHT', 1.72), K('holz_frost_1', 0, .7, 200, 5000, aus=.2), .16, .1)
# die Teile der Haustuer landen: Brett auf dem Podest, Scharnier und Schloss auf der Stufe, Splitter im Gras (bleiben liegen)
for t_, d_, g_, p_ in ((215.55, .62, .16, .1), (215.78, .5, .11, -.1), (216.05, .4, .08, .2)): G(t_, K('alltag-holzklotz', 0, d_, hi=4200, aus=.15), g_, p_, .8)
for t_, g_, p_ in ((215.70, .07, .15), (215.98, .05, -.1)): G(t_, K('alltag-schloss_klick', 0, .3, 700, 6500, aus=.08), g_, p_, .8)
# Streifenwagen: beide Tueren, Aussteigen
def autotuer_auf(t, g, pan=0, hi=7000, nass=1.): TR(t, K('autotuer', .70, 1.35, hi=hi, aus=.12), g, pan, nass); G(nach(t, .16), K('autotuer', 1.35, 2.6, 150, hi, ein=.05, aus=.3), g*1.6, pan, nass)
def autotuer_zu(t, g, pan=0, hi=7000, nass=1.): TR(t, K('autotuer', 3.80, 5.0, hi=hi, aus=.3), g, pan, nass); G(t, schlag(62, .4, .1), g*.4, pan, nass)
# Beide Polizisten steigen vor dir ein, Tueren zu, Gurte, der Wagen faehrt an
for l, g, p_ in ((.10, .10, -.2), (.42, .11, -.2), (.70, .11, -.25), (.65, .09, .3), (1.05, .09, .3)): schritt(I('ABFAHRT', l), 'stein', g, p_, 2600)
G(I('AUSSTIEG', .95), K('pistole_ziehen_1', .15, .9, aus=.1), .22, .15, .6); G(240.0, K('pistole_ziehen_1', .15, .8, 200, 4000, aus=.1), .13, .1, .4); G(265.75, K('pistole_ziehen_1', .15, 1.7, aus=.15), .24, .15, .4)   # Dienstwaffe heraus, weg, heraus
autotuer_auf(I('ABFAHRT', .15), .24, -.25, 4200)
for l, g, p_ in ((1.25, .12, -.2), (1.75, .10, -.2), (1.95, .12, .25), (2.45, .10, .25)): G(I('ABFAHRT', l), K('stoff', 0, 1.0), g, p_); TR(I('ABFAHRT', l + .15), K('koerper_faellt_4', 0, .3, 80, 1300), g*1.1, p_)
autotuer_zu(I('ABFAHRT', 2.49), .50, -.2, nass=.6); autotuer_zu(I('ABFAHRT', 3.14), .44, .25, nass=.6); G(I('ABFAHRT', 3.28), K('taxi_gurt_klickt', .20, .47, aus=.04), .13, -.2, .3); G(I('ABFAHRT', 3.46), K('taxi_gurt_klickt', .20, .47, aus=.04), .11, .2, .3)
G(I('ABFAHRT', 3.62), K('reifen', 3.0, 4.1, hi=2600, ein=.05, aus=.3), .20); G(I('ABFAHRT', 3.7), K('stoff', 0, 1.4), .09); flaeche(I('ABFAHRT', .2), I('ABFAHRT', 6.4), 'regen_fenster', .012, 350, 3200, 5, .8, 1.2)
autotuer_auf(I('AUSSTIEG', .21), .32, .15); autotuer_auf(I('AUSSTIEG', .30), .24, -.15); G(I('AUSSTIEG', .5), K('stoff', 0, .9, tempo=1.3), .09, .1); G(I('AUSSTIEG', 1.05), K('gurt_1', 0, .4), .08, .1)
for l, p_ in ((.71, .15), (1.33, .15), (.78, -.15), (1.41, -.15)): schritt(I('AUSSTIEG', l), 'kies', .14, p_)
# Gurte der Polizisten gehen auf und rollen sich ein; oben im Wagen reisst der Gurt des Fahrers
for t_, p_ in ((231.0, .12), (231.12, -.12)): G(t_, K('taxi_gurt_klickt', .20, .47, aus=.04), .10, p_, .5); G(nach(t_, .12), K('taxi_gurt_zieht', .1, .5, aus=.1, tempo=1.3), .05, p_, .4)
TR(275.92, K('alltag-naht_reissen', 0, .6, hi=6000, aus=.12), .34, .25); G(275.90, K('taxi_gurt_klickt', .38, .5, aus=.05), .20, .2, .3)
# Der Junge schnallt sich an: greift, zieht das Band ueber die Brust, Zunge rastet ein
G(I('GURT', .20), K('stoff', 0, .7), .10, -.2); G(I('GURT', .72), K('taxi_gurt_zieht', 0, .85, aus=.1, tempo=.90), .20, -.15, .25); G(I('GURT', 1.15), K('stoff', .5, 1.2), .09); TR(I('GURT', 1.72), K('taxi_gurt_klickt', .20, .47, aus=.04), .30, .12, .3); G(I('GURT', 2.45), K('alltag-stoff_jacke', 0, .6, 200, 3800), .06)
# Seitenfenster: drei Hiebe, dann zerrt es ihn hinaus
for i, l in enumerate((.62, 1.12, 1.62)): TR(I('FENSTER_BRUCH', l), K('effekt-einschlag' if i == 2 else 'effekt-treffer', 0, 1.0, hi=5000, aus=.3), .40 + .08*i, .35, .8); TR(I('FENSTER_BRUCH', l), K('blech', .95, 1.5, hi=4000, aus=.2), .24, .35); G(I('FENSTER_BRUCH', l), schlag(52, .7, .2), .28, .2); G(I('FENSTER_BRUCH', l + .01), K('glas_zerbricht_%d' % (2, 3, 1)[i], 0, (.4, .5, 2.2)[i], (900, 700, 0)[i] or None, aus=.2), (.14, .20, .52)[i], .35)
bruell(I('FENSTER_BRUCH', 1.70), 0, .30, 5200, .92, 2.0, .3); G(I('FENSTER_BRUCH', 2.35), K('koerper_faellt_2', 0, .6, hi=3000), .30, .3); G(I('FENSTER_BRUCH', 2.4), K('stoff', 0, 1.6, tempo=1.1), .18, .3); G(I('FENSTER_BRUCH', 2.6), K('gurt_2', 0, .8, hi=5000), .14, .2); G(I('FENSTER_BRUCH', 3.0), K('glas_zerbricht_4', .3, 1.2, 900, 7000, aus=.4), .10, .3)
G(I('FENSTER_BRUCH', 2.22), K('mann_schreit_1', .25, 4.9, 120, 9000, aus=.5), .46, .3, .8)   # Todesangst: es packt den Beifahrer
flaeche(I('FENSTER_BRUCH', 1.62), 288.4, 'wind', .030, 200, 2600, 5, .15, 1.0, .25)   # Fahrtwind durch das offene Fenster
G(275.6, K('blech', 5.55, 7.1, hi=4200, aus=.4, tempo=.95), .26, .35); G(275.7, K('stoff', 0, 1.5, tempo=1.05), .20, .3); G(276.5, K('knochen_brechen_2', .05, .5, 200, 4000, aus=.15), .14, .35); bruell(276.4, 1, .20, 3800, .85, 2.0, .35)
TR(277.75, K('koerper_faellt_1', hi=1500), .44, .2); G(277.75, K('blech', .95, 1.6, hi=2400, aus=.3), .34, .2); G(278.1, K('effekt-wind', 2, 3.6, 150, 1500, ein=.1, aus=.6), .14, .3)
# Flucht, das Wesen kommt, Kriechen, Einsteigen
G(301.75, K('stoff', .3, 1.2), .10, .1); G(nach(I('WALDLAUF', 0), .3), K('atem_mann', 0, 1.6, hi=4000, tempo=1.25), .09, .1, 1)
for a in (307.0, 307.55, 308.0): G(a, K('holz_frost_1', 0, .5, 300, 4500, tempo=1.2, aus=.2), .07, .5, 2)
s, t = alle('wesen_kommt'); n = 0
while s < t - .5: q = (s - 315.)/11; G(s + .30, K('station4_schlurfen', (n*1.7) % 8, (n*1.7) % 8 + .6, hi=2600, ein=.05, aus=.25), .05 + .09*q, .25 - .25*q); G(s + .1, K('atem_mann', 0, 1.2, hi=1500, tempo=.7, aus=.4), .03 + .05*q, .2); s += 1.42; n += 1
s, t = 354.4, 360.4; n = 0
while s < t: G(s, K('station4_schlurfen', (n*1.3) % 8, (n*1.3) % 8 + .5, hi=2600, ein=.04, aus=.2), .10, .15*(-1)**n); G(s + .18, K('kratzen_1', 2 + n*.4, 2.35 + n*.4, 300, 3200, ein=.03, aus=.15), .08, -.1*(-1)**n); s += (.8, .55, .7)[n % 3]; n += 1
for n, t in enumerate((361.62, 362.02, 362.42, 362.82, 363.22, 363.62, 366.15, 366.55, 366.95)): G(t, K('station4_schlurfen', (n*1.1) % 8, (n*1.1) % 8 + .38, hi=3000, ein=.03, aus=.15), .11, .1*(-1)**n); G(t + .05, K('stoff', .2 + .1*n, .55 + .1*n), .07)
G(367.85, K('klinke_2', 0, .4, 200, 5000), .12, -.1); G(368.55, K('alltag-treffer_tief', 0, .4, hi=1800), .10, .1); autotuer_auf(369.70, .28, -.15)
for t, g in ((371.0, .10), (372.6, .14), (374.3, .11)): G(t, K('stoff', 0, 1.3), g); G(t + .15, K('koerper_faellt_4', 0, .4, 80, 1200), g*1.1)
for l, g in ((.95, .10), (1.75, .12), (2.35, .11)): G(I('BEIN_REIN', l - .15), K('stoff', .4, 1.2), g); TR(I('BEIN_REIN', l + .25), K('koerper_faellt_4', 0, .3, 80, 1300), g*1.2)
G(I('BEIN_REIN', 1.0), K('atem_frau', 1.5, 2.6, 300, 4500, tempo=1.2), .08, 0, .2); G(I('BEIN_REIN', 3.35), K('autotuer', 1.5, 2.3, 150, 5000, ein=.1, aus=.1), .22, -.2); autotuer_zu(I('BEIN_REIN', 4.05), .52, -.2, nass=.6); TR(I('BEIN_REIN', 4.98), K('lichtschalter_1', 0, .4), .22, .2); G(I('BEIN_REIN', 5.05), schlag(70, .3, .1), .08, .1)
# Auf dem Ruecksitz faellt es ueber den Polizisten her
G(381.45, K('mann_kampf_schrei_1', .1, 2.6, 150, 7000, aus=.15), .62, .2, .6); G(383.05, K('mann_kampf_schrei_1', 2.72, 4.9, 120, 7000, aus=.5), .46, .2, .6)   # er wehrt sich, schreit, verstummt
G(381.80, K('effekt-hieb_schnell', 0, .9, hi=2400), .16, .2); TR(382.42, K('koerper_faellt_1', hi=1500), .38, .2); TR(382.95, K('koerper_faellt_2', hi=1200), .30, .2); bruell(382.3, 1, .18, 1800, .95, 2.4, .2)
for n, t in enumerate((383.2, 383.65, 384.1, 384.5)): TR(t, K('effekt-hieb_schwer', 0, .5, hi=1500), .18 - .02*n, .2); G(t + .05, K('biss_knacken_%d' % (n % 4 + 1), 0, .35, 200, 1700, aus=.12), .13, .2)
for t, nm in ((391.75, 'taste_rekorder_1'), (392.05, 'alltag-klick_trocken'), (407.95, 'taste_rekorder_1')): G(t, K(nm, 0, .3, 400, 5000), .14, .2, .3)
G(407.35, K('gurt_3', 0, .5, 300, 4000), .06, .2, .3)
for n in range(9): G(I('ANFAHRT', .25 + n*.62), schlag(80, .22, .1), .10, -.2 + .4*(n % 2)); G(I('ANFAHRT', .33 + n*.62), schlag(74, .2, .1), .07, -.2 + .4*(n % 2))
# Aussteigen auf der Bruecke: Griff, Schloss, Scharnier; die Welt draussen wird hoerbar
G(I('AUTO_RAUS', .42), K('taxi_gurt_klickt', .20, .47, aus=.04), .16, .12, .3); G(I('AUTO_RAUS', .55), K('taxi_gurt_zieht', .1, .6, aus=.12, tempo=1.25), .08, 0, .3)
autotuer_auf(I('AUTO_RAUS', .86), .46, -.2, nass=.6); flaeche(I('AUTO_RAUS', .95), 556.0, 'wind', .016, 120, 1500, 2, 1.2, 1.5); G(I('AUTO_RAUS', 1.9), K('stoff', 0, 1.4), .10)
for l, g in ((2.45, .15), (3.35, .13)): schritt(I('AUTO_RAUS', l), 'stein', g, 0, 5000)
G(I('AUTO_RAUS', 3.3), K('atem_frau', 1.5, 2.4, 300, 4500, tempo=1.2), .07, 0, .2)
for d in (.55, 1.35, 2.2): schritt(nach(I('AUTO_RAUS', 3.99), d), 'stein', .10); G(nach(I('AUTO_RAUS', 3.99), d + .25), K('station4_schlurfen', 1 + d, 1.4 + d, hi=2600, ein=.05, aus=.2), .08)
# ---------------------------------------------------------------- Laerm: jeder Schlag tut ihm mehr weh, zuletzt der grosse Schrei
for n, t in enumerate(S): q = n/(len(S) - 1); TR(nach(t, .02), K('effekt-metal', hi=8000), .14 + .06*q, (-.25, .25)[n % 2]); laut_w(nach(t, .10), 'monster-monster_schmerz', .13 + .20*q, 0, 1.0 + .3*q, .74 + .05*(n % 3), 5000, 0, 1.2, .3) if n in (0, 1, 3, 5) else None
bruell(nach(S[1], .25), 1, .22, 3600, .82, 1.4); bruell(nach(S[4], .15), 0, .28, 4600, .95, 1.7)
G(489.70, K('laermschrei', .05, 8.0, 60, 9000, ein=.01, aus=2.2), 1.0, 0, 1.6); G(489.72, K('schrei_verzerrt_2', 0, 2.2, 200, 6000, tempo=.8, aus=.8), .24, .1); G(489.72, schlag(40, 1.6, .2), .30)
for n, t in enumerate((491.3, 492.6, 494.2, 495.9)): G(t, K('kauen_nass_%d' % (n % 3 + 1), 0, .9, 80, 3000, tempo=.8, aus=.3), .10, 0); G(t + .5, K('atem_mann', 0, 1.4, hi=2200, tempo=.62 + .06*(n % 2), aus=.4), .12, 0)
G(490.2, K('stoff', 0, 1.2), .12, -.1); TR(490.9, K('koerper_faellt_4', 0, .6, hi=2600), .22, -.1); G(491.6, K('atem_frau', 1.5, 2.6, 300, 4500, tempo=1.2), .07, -.1)
for t in (482.2, 484.6, 487.0, 490.4): G(t, K('turm_eisen_knarrt', .4, 2.2, 120, 2400, tempo=.9, aus=.5), .06, .2)   # das Tragwerk arbeitet
# ---------------------------------------------------------------- Kampf (l = Sekunden seit Beginn des Einschubs)
def eisen(t, g, tp=1.1, pan=.2, d=2.4): TR(t, K('bruecke', .06, d, 60, 6500, ein=.001, aus=1.0, tempo=tp), g, pan, 1.4); TR(t, K('effekt-landung', 0, .9, hi=3000), g*.7, pan); G(t, schlag(46, 1.0, .2), g*.6, pan)
KA = lambda l: nach(I('KAMPF', 0), l); KL = 10.2; BZ = lambda m, s: Neu(m*60 + s - 5.05)   # BZ: Zeiten aus dem Bruecken-Bericht (dort 5,05 s spaeter)
def huelse(t, g=.16, pan=0): i = _z['h'] = _z.get('h', -1) + 1; TR(t, K('patronenhuelsen_1', (.15, 1.72)[i % 2], (1.1, 2.7)[i % 2], 700, 11000, ein=.002, aus=.25), g, pan, 1.2)
for n, t in enumerate(alle('schuesse_bruecke') + alle('schuesse3') + alle('schuesse4')): huelse(nach(t, .32 + .07*(n % 4)), .055 + .015*(n % 2), -.3 + .2*(n % 4))
for l in (.35, .75, 1.15, 2.3, 2.9, 3.35, 4.1, 5.0, 5.5, 9.0, 9.5, 9.95, 10.6): schuss(KA(l), .24, 3400, -.3 + .2*(int(l*10) % 4), 1.6)
def hieb(t, g=.44, pan=0): G(nach(t, -.16), K('effekt-hieb_schnell', 0, .5, tempo=1.1), g*.6, pan); TR(t, K('effekt-hieb_schwer'), g, pan); G(nach(t, .02), K('stoff', 0, .9, 300, 7000, tempo=1.3), g*.5, pan); TR(nach(t, .03), K('biss_knacken_1', 0, .4, 150, 5000, aus=.2), g*.45, pan); [G(nach(t, .25 + n*.17), K('wassertropfen_%d' % (n % 2 + 1), 0, .3, 300, 5000), .05, pan) for n in range(5)]
def bauch(t, g=.40, pan=0): TR(t, K('effekt-treffer', 0, .8, hi=3000), g, pan); G(t, schlag(56, .5, .1), g*.6, pan)
# Polizist 1: Hieb, Schlag in den Bauch, Biss, er faellt
G(KA(.98), K('effekt-hieb_schnell', 0, .9), .26, 0); hieb(BZ(9, 34.22), .44, -.1); G(BZ(9, 34.27), K('polizist1_schrei', 0, .85, ein=.004, aus=.10), .40, -.1)
bauch(BZ(9, 35.16), .40, -.1); G(BZ(9, 35.20), K('polizist1_schrei', 1.85, 2.4, aus=.06), .42, -.1); bruell(BZ(9, 34.6), 0, .16, 4600, .9, 1.2)
TR(BZ(9, 35.68), K('biss_knacken_1', 0, .5, 150, 6000, aus=.2), .44, -.1); G(BZ(9, 35.68), schlag(56, .6, .2), .26); G(BZ(9, 35.72), K('polizist1_schrei', 3.0, None, aus=.25), .42, -.1)
TR(BZ(9, 37.0), K('koerper_faellt_1'), .44, -.1); G(BZ(9, 37.0), schlag(58, .6, .1), .20); G(BZ(9, 37.5), K('polizist1_stoehnt', 0, 2.2, aus=.4), .20, -.15); G(BZ(9, 44.0), K('polizist1_stoehnt', 1.0, 3.2, 200, 6000, ein=.05, aus=.5), .10, -.3)
# Eisenstange, dann Polizist 2: Hieb, Schlag, Luft bleibt weg, Wurf
TR(BZ(9, 38.05), K('effekt-metal', hi=7000), .40, .1); laut_w(BZ(9, 38.12), 'monster-monster_schmerz', .40, 0, 1.2, .82, 6000, 0, 1.4, .3); TR(BZ(9, 38.85), K('eisenstange_asphalt_1', 0, None, aus=.4), .40, .12)
G(BZ(9, 39.22), K('polizist2_schrei', .28, .95, aus=.08), .42, .1); hieb(BZ(9, 39.78), .42, .1); bauch(BZ(9, 40.80), .40, .1); G(BZ(9, 41.36), K('polizist2_schrei', .95, None, ein=.02, aus=.3), .30, .15)
bruell(KA(8.2), 1, .26, 4600, .9, 1.7); G(KA(KL - .12), K('effekt-whoosh2', 0, 1.0, hi=4000), .24, .2); TR(KA(KL + .62), K('koerper_faellt_1'), .52, .3); G(KA(KL + .62), schlag(56, .7, .1), .26, .3); G(KA(KL + .72), K('station4_schlurfen', 4, 4.8, hi=3000, ein=.02, aus=.3), .16, .3)
# ---------------------------------------------------------------- Brand, Sprung, Sturz: ein Feuer, das von der Zuendung bis zum Fluss nie abreisst
ZU = N_(e('zuendet')); AUFW = I('STURZ', 2.85); AB_ = I('STURZ', 1.05)
for a, b in ((510.45, 514.3), (519.4, 522.3), (525.0, 525.95), (531.6, 532.7), (537.55, 539.6)):
    d = float(N_(b)) - float(N_(a)); G(N_(a), K('gasbrenner', 0, min(6.8, d + .1), 60, 9000, ein=.01, aus=.18), .52, .25)
    if d > 1.5: G(N_(a), K('effekt-feuerstoss', 0, 2.4, hi=5000, aus=1.0), .26, .2)
G(ZU, K('feuer', 0, 5.0, aus=2.5), .52); TR(nach(ZU, .05), K('effekt-feuerstoss', 0, 2.8), .40)
KF = [(0, .7), (1.2, 1.0), (float(N_(514.4)) - ZU, 1.0), (float(N_(518.4)) - ZU, .55), (float(N_(518.7)) - ZU, 1.15), (float(N_(536.5)) - ZU, 1.05), (float(N_(544.0)) - ZU, .9), (AUFW - ZU - .4, 1.0), (AUFW - ZU, .9)]
def feuer(a, b, name, g, von, bis, hi, takt):
    x = K(name, von, bis, 60, hi, ein=0, aus=0); x = x/rms(x)*.25; u = int(.9*SR); m = int((b - a)*SR); y = np.zeros(m + len(x), F4); i = q = n = 0
    while i < m: s_ = x[q:].copy(); s_[:u] *= np.sqrt(np.linspace(0, 1, u)); s_[-u:] *= np.sqrt(np.linspace(1, 0, u)); y[i:i + len(s_)] += s_; i += len(s_) - u; n += 1; q = int(len(x)*((n*takt) % .45))
    y = y[:m]*np.interp(np.arange(m)/SR, [p[0] for p in KF], [p[1] for p in KF]); leg(fx, a, raute(y, .5, .03), g, .03, 'bruecke', .7)
feuer(ZU, AUFW, 'koerperfeuer', .125, 1.6, 11.4, 9000, .37); feuer(ZU, AUFW, 'feuer', .055, 3.2, 12.2, 2600, .23)
for n in range(34): t = nach(ZU, .9 + n*(AUFW - ZU - 1.6)/34 + .25*np.sin(n*2.7)); G(t, K('effekt-funken' if n % 3 == 0 else 'turm_reissen_brennen', (n*.37) % .8, (n*.37) % .8 + .3, 900, 9000, aus=.12), .09 + .05*(n % 4 == 0), .5*np.sin(n*1.9))   # Glut platzt, Funken
G(nach(ZU, .35), K('brandschrei', .2, 8.5, 60, 9000, ein=.02, aus=1.5), .52, 0, 1.5); bruell(nach(ZU, 1.6), 0, .22, 4800, .9, 2.2)
bruell(e('regt_sich', 0, .3), 1, .30, 5000, .8, 2.4); G(e('regt_sich', 0, 1.6), K('brandschrei', 2.6, 8.0, 60, 8000, ein=.05, aus=1.2, tempo=.94), .40, 0, 1.4); G(e('regt_sich'), K('kratzen_1', 6.6, 7.4, 200, 4000), .20)
G(BZ(9, 57.08), K('brenner_mann_schrei', 0, .42, aus=.06), .36, .25); G(BZ(9, 59.84), K('brenner_mann_schrei', 1.2, 2.3, ein=.01, aus=.3), .30, .25); hieb(BZ(9, 58.45), .36, .2); G(BZ(9, 58.49), K('brenner_mann_schrei', .5, .92, ein=.004, aus=.06), .34, .25)
hieb(BZ(10, 2.40), .40, -.1); G(BZ(10, 2.52), K('polizist3_schrei', .08, 1.05, aus=.1), .42, -.1); TR(BZ(10, 2.95), K('koerper_faellt_1'), .44, -.15); G(BZ(10, 2.95), schlag(56, .6, .1), .24, -.1); G(BZ(10, 3.3), K('polizist1_stoehnt', 3.4, 4.6, ein=.03, aus=.4, tempo=1.12), .14, -.2)
G(BZ(10, 2.8), K('vierbeinig_rennt_1', .5, 2.35, ein=.03, aus=.12), .44, .05); G(BZ(10, 6.0), K('vierbeinig_rennt_1', .7, 2.2, ein=.05, aus=.3), .30, .1); bruell(BZ(10, 3.3), 1, .28, 5000, .9, 1.2)
for n, q_ in enumerate((4.61, 5.04, 5.39)): TR(BZ(10, q_), K('blech', 0, .9, hi=6000, aus=.3), .44 + .05*n, .1); G(BZ(10, q_), schlag(52, .7, .3), .32); G(BZ(10, q_ + .08), K('gurt_4', 0, .5, hi=3000), .06, .1)
bruell(BZ(10, 5.45), 0, .34, 5200, .88, 1.5); hieb(BZ(10, 18.85), .44, .1); G(BZ(10, 18.87), K('polizist2_gepackt', .9, 1.14, ein=.004, aus=.05), .44, .1); G(BZ(10, 17.86), K('polizist2_gepackt', .3, .62, aus=.04), .34, .1); G(BZ(10, 19.88), K('polizist2_gepackt', 1.4, 2.35, ein=.01, aus=.12), .40, .1); eisen(BZ(10, 20.75), .14, 1.6, .15, .7)
for a_, d_, g_ in ((9*60 + 30.6, 2.6, .14), (9*60 + 51.3, 1.8, .16), (10*60 + 7.9, 3.0, .15)): G(BZ(0, a_), K('maenner_angst_atem', .3, .3 + d_, 150, 7000, ein=.25, aus=.5), g_, -.1)
TR(523.3, K('koerper_faellt_2', 0, .6, hi=3000), .32, .2); G(523.4, K('station4_schlurfen', 5, 7.2, hi=3000, aus=.4), .22, .2); G(523.6, K('gurt_4', 0, .8, hi=5000), .10, .2); G(525.75, K('effekt-hiss', 0, 1.4, 500, 8000, aus=.5), .16, .2); laut_w(525.6, 'monster-monster_schmerz', .40, 0, 1.4, .86, 6500, .1, 1.4, .3)
G(526.6, K('brandschrei', 4.5, 9.0, 60, 7000, ein=.08, aus=1.0, tempo=.9), .30, .1, 1.4)
G(I('SPRUNG_HOCH', .55), K('turm_eisen_knarrt', 0, .6, 100, 1500, tempo=.9), .10); G(I('SPRUNG_HOCH', 1.05), K('effekt-whoosh2', 0, 1.2, hi=5000), .36, .1); G(I('SPRUNG_HOCH', 1.12), K('effekt-feuerstoss', .1, 1.4, hi=5000, aus=.5), .26, .1); bruell(I('SPRUNG_HOCH', .95), 0, .28, 5000, .88, 1.2); eisen(I('SPRUNG_HOCH', 1.87), .46, .92)
for n, q_ in enumerate((12.85, 13.02, 13.16, 13.29, 13.43, 13.58, 13.78, 14.10, 14.26, 14.39, 14.53, 14.80, 15.66, 15.77, 15.88, 15.98, 16.09, 16.19)): eisen(BZ(10, q_), .10 + .03*(n % 2), 1.45 + .1*(n % 3), .2 + .02*n, .7); G(BZ(10, q_ + .05), K('kratzen_1', (n*.9) % 6, (n*.9) % 6 + .16, 600, 5000, ein=.01), .06, .3)
for n, q_ in enumerate((12.94, 13.23, 13.51, 13.98, 14.33, 14.62)): eisen(BZ(10, q_), .07, 1.2, .25, .6)
G(532.0, K('brandschrei', 6.0, 10.5, 60, 6000, ein=.1, aus=1.2, tempo=.86), .30, .25, 1.6); G(535.40, K('effekt-whoosh2', 0, .9, hi=4500), .34, .2); TR(536.1, K('koerper_faellt_1'), .56, .15); G(536.1, schlag(46, 1.0, .2), .36, .1); TR(536.1, K('effekt-einschlag', 0, 1.2, hi=3000, aus=.4), .26, .1)
TR(536.40, K('koerper_faellt_2', 0, .5, hi=3000), .36, .1); G(536.45, K('stoff', 0, 1.8, tempo=1.1), .18, .1); bruell(536.8, 0, .30, 5200, .86, 1.8, .1); G(537.6, K('kratzen_1', 2.0, 2.9, 300, 4500, ein=.02), .13, .1); laut_w(538.25, 'monster-monster_schmerz', .46, 0, 1.4, .80, 7000, .1, 1.4, .3); G(538.4, K('stoff', .2, 1.4), .14); G(538.6, K('brandschrei', 1.0, 5.6, 60, 8000, ein=.03, aus=1.0, tempo=.92), .40, .1, 1.5)
G(540.72, K('effekt-whoosh2', 0, .8, hi=4500), .28, .2); eisen(541.2, .40, 1.12, .2, 2.0); G(541.9, K('turm_eisen_knarrt', .3, 2.8, 120, 2600, tempo=.92, aus=.5), .22, .2); G(542.6, K('brandschrei', 7.0, 11.0, 60, 5000, ein=.1, aus=.8, tempo=.84), .28, .2, 1.6); G(543.8, K('kratzen_1', 4.4, 5.2, 500, 5500, ein=.01), .12, .25)
G(nach(AB_, -.25), K('turm_eisen_knarrt', 1.0, 2.0, 200, 3600, tempo=1.2, aus=.2), .22, .2); G(AB_, K('laermschrei', 1.0, 5.5, 60, 7000, ein=.02, aus=1.6, tempo=.80), .62, .1, 2.6); G(AB_, K('effekt-wind', 1, 3.2, 120, 3500, ein=.25, aus=.12), .30, .1); G(nach(AB_, .15), K('effekt-feuerstoss', 0, 2.0, hi=4500, aus=.6), .30, .1)
G(nach(AUFW, -.18), K('flusssturz', .05, 8.9, 35, 9000, ein=.01, aus=1.6), 1.0, 0, 1.4); G(AUFW, schlag(38, 1.8, .2), .50); G(AUFW, K('effekt-splash', 0, 2.0, hi=7000), .34, .1); G(nach(AUFW, .12), K('effekt-hiss', 0, 2.9, 600, 9000, ein=.05, aus=1.2), .28); G(nach(AUFW, .8), K('effekt-hiss', .3, 2.8, 900, 7000, ein=.3, aus=1.4, tempo=.85), .16, -.2)
G(nach(AUFW, 1.1), K('unterwasser', 1.0, 6.9, 40, 5000, ein=.4, aus=1.2), .30, 0, .5); flaeche(nach(AUFW, 1.5), nach(AUFW, 11), 'brandung_2', .020, 80, 1600, 2, 1.5, 4.0)
leg(fx, e('letzter_blick', 0, -.05), K('summen', 5.7, 8.2, 90, 2600, ein=.1, aus=.3, tempo=.88), .055, 0, 'bruecke', 2.6)   # das Summen kommt zurueck
# Regen nur, wo das Bild ihn zeigt, kurz und leise
for a, d, g in ((e('gehoben', 0, -.6), 4.2, .012), (e('wagen_faehrt', 0, .6), 4.5, .010), (e('letzter_schuss', 0, .5), 4.0, .012), (e('bruecke_auf', 0, .1), 3.6, .009)): flaeche(a, a + d, 'regen_fenster', g, 350, 3200, 3 + a % 9, 1.2, 1.6)
# ---------------------------------------------------------------- Klangteppiche: sparsam, mit echten Pausen
STUECK = dict(doppel=('drone_dunkel', 40, 2200, 0), unten=('spannung_teppich_1', 40, 3500, 1), steigt=('geigen_steigen_1', 60, 5200, 2), horror=('spannung_teppich_2', 40, 3500, 1), jagd=('musik-spannung_2', 40, 4200, 5))
def stueck(a, b, name, ab, db, ein=2., aus=2.):   # Klangteppich aus der Sammlung, nahtlos verlaengert; 'steigt' endet genau mit dem Bild
    a, b = N_(a), N_(b); nm, lo, hi, dazu = STUECK[name]; d = b - a; n = int(d*SR); x = K(nm, lo=lo, hi=hi, ein=0, aus=0); x = x/rms(x)*10**((db + dazu)/20); u = int(1.2*SR)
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
           (e('krallen'), S3('schreck_schlag_2', 'blech', 'schrei_verzerrt_1', 'geigen_reissen_2'), 1.20, .74), (e('regt_sich'), S3('schreck_schlag_1', 'monster-zombie_angriff_2', 'schrei_verzerrt_2', 'geigen_reissen_1', 'monster-monster_bruellt'), 1.05, 1.0), (e('letzter_blick'), S3('schreck_schlag_2', 'schreck_schlag_1', 'schrei_verzerrt_1', 'monster-zombie_angriff', 'geigen_reissen_2', 'monster-monster_bruellt'), 1.16, .95)]
NACH = np.ones(N, F4)
for t, L, g, w in SCHRECK:
    y = np.zeros((int(6*SR), 2)); schreckschlag(y, .5, L); y = np.tanh(y*2.2)/2.2; y *= np.interp(np.arange(len(y))/SR, [0, 1.6, 2.6, 5.5, 6], [1, 1, .55, 0, 0])[:, None]; t = N_(t); i = int((t - .5)*SR); m_ = min(len(y), N - i); sch[i:i + m_] += (y[:m_]*g).astype(F4)
    T_ = np.arange(N)/SR; NACH = np.minimum(NACH, np.interp(T_, [t - w - .22, t - w - .06, t - .02, t], [1, .0, .0, 1]).astype(F4))
hz *= .62 + .38*duck; grund = mus*(.55 + .45*duck); fx *= .52 + .48*duck; b1 = lambda x: filt(x.mean(1), 300, 4000); q1 = b1(st); SATZ = sorted(Z.items(), key=lambda q: q[1]['a'])
def senke(x, ziel, tief):   # je Satz so weit absenken, dass die Stimme ziel dB darueber liegt
    q2 = b1(x); gk = np.ones(N//480 + 1); tk = np.arange(len(gk))*.01
    for k, z in SATZ:
        za_, zb_ = ZF[k]; a, b = int(za_*SR), int(zb_*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [za_ - .25, za_ - .02, zb_, zb_ + .4], [1, g, g, 1]))
    x *= hoch(gk)[:, None]
senke(grund, 24, 14); senke(fx, 18, 16); senke(sum_, 16, 12); senke(hz, 14, 11)
# Herz vorn halten: wo Regen, Kampf oder Klopfen es verdecken, Herz etwas lauter und alles andere etwas leiser (ueber rund 1,5 s geglaettet, damit nichts pumpt)
r_ = filt((grund + fx + sum_).mean(1), 250, None); hh = filt(hz.mean(1), 250, None); en = lambda x, a: float(np.sqrt((x[int(a*SR):int((a + .06)*SR)]**2).mean()) + 1e-9); TK, ND = [0], [0]
for Z_ in TAKT:
    for t, t2 in zip(Z_, Z_[1:]):
        if t2 >= N/SR: continue
        frei_ = not any(x - .1 < t2 and y + .1 > t - .05 for x, y in ZF.values()); TK.append(t); ND.append(min(17, max(0, 14.5 - 20*np.log10(max(en(hh, t + d) for d in (-.03, 0, .03))/np.median([en(r_, q) for q in np.arange(t + .05, t2 - .05, .02)])))) if frei_ else 0)
gt = np.arange(N//480 + 1)*.01; nd = np.zeros(len(gt))
for t, d in zip(TK[1:], ND[1:]): nd = np.maximum(nd, d*np.clip(1.25 - np.abs(gt - t)/1.2, 0, 1))
ke = np.hanning(80); nd = np.convolve(nd, ke/ke.sum(), 'same'); hz *= hoch(10**(nd*.45/20))[:, None]; [x.__imul__(hoch(10**(-nd*.55/20))[:, None]) for x in (grund, fx, sum_)]
_t = np.arange(N)/SR; _b = float(N_(BRUCH)); DU = np.interp(_t, [_b - .10, _b - .02, _b + .42, _b + .9], [1, .16, .22, 1]); _k = ZF['e53']; DU *= np.interp(_t, [_k[0] - .12, _k[0] - .02, _k[1], _k[1] + .2], [1, .45, .45, 1])
_s = float(N_(e('krallen')))   # der Schreck selbst bleibt voll, sein Nachhall geht unter dem Satz weg
SD = np.where(_t < _k[1] + 6, np.interp(_t, [_s + .30, _k[0] + .04, _k[1], _k[1] + 6], [1, .09, .05, 0]), 1); sch *= SD[:, None].astype(F4)
bg = (grund + fx + sum_ + hz)*(NACH*DU)[:, None] + kna; an = int(1.2*SR); bg[:an] *= np.linspace(.0, 1, an)[:, None]; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 28)
m = np.tanh(m*1.25)/1.25; n4 = int(.8*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m = m/max(1, np.abs(m).max()); sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT'); sch[-n4:] *= np.linspace(1, 0, n4)[:, None]; sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump([round(float(N_(q[0])), 3) for q in SCHRECK], open(B + '/schreck.json', 'w'))
# ---------------------------------------------------------------- Pruefung
print('Stimme %.1f dB, Musik %.1f, Geraeusche %.1f, Spitze %.2f, Laenge %.2f' % (nl(st), nl(mus), nl(fx), np.abs(m).max(), len(m)/SR)); s2 = b1(bg); A = [(k, nl(q1[int(ZF[k][0]*SR):int(ZF[k][1]*SR)]) - nl(s2[int(ZF[k][0]*SR):int(ZF[k][1]*SR)]), z) for k, z in SATZ]
print('Saetze mit weniger als 16 dB Abstand:', ' | '.join(f"{k} {d:.0f} dB ({z['a']:.0f}s)" for k, d, z in A if d < 16) or 'keine'); stimme = np.median([nl(st[int(a*SR):int(b*SR)]) for a, b in ZF.values()]); w = SR//2; frei = [(i/2, nl(bg[i*w:(i + 1)*w])) for i in range(N//w) if duck[i*w:(i + 1)*w].min() > .95]
print('Stimme im Satz %.1f dB; Pausen (halbe Sekunden): Mitte %.1f, still (unter -55) %d von %d' % (stimme, np.median([x for _, x in frei]), sum(x < -55 for _, x in frei), len(frei))); print('lauteste Pausen:', ' '.join(f'{t:.0f}s:{x:.0f}' for t, x in sorted(frei, key=lambda q: -q[1])[:14])); print('erste 15 s Hintergrund: %.1f dB' % nl(bg[:15*SR])); print(len(BENUTZT), 'Klaenge:', ' '.join(sorted(BENUTZT)))
# Herz: hebt sich jeder Schlag ueber 250 Hz (Handy-Lautsprecher) vom Rest dazwischen ab? Saetze ausgenommen
h_ = filt(m.mean(1), 250, None); e_ = lambda a: float(np.sqrt((h_[int(a*SR):int((a + .06)*SR)]**2).mean()) + 1e-9); im_satz = lambda a, b: any(x - .1 < b and y + .1 > a for x, y in ZF.values())
for Z_ in TAKT:
    D = [20*np.log10(max(e_(t + d) for d in (-.03, 0, .03))/np.median([e_(q) for q in np.arange(t + .24, t2 - .10, .02)] or [1])) for t, t2 in zip(Z_, Z_[1:]) if not im_satz(t - .05, t2) and t2 < N/SR]
    print('Herz %6.1f bis %6.1f: %3d freie Schlaege, Abstand Mitte %4.1f dB, unter 8 dB: %d' % (Z_[0], Z_[-1], len(D), np.median(D) if D else 0, sum(x < 8 for x in D)))
