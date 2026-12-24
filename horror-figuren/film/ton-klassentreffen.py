"""Ton fuer "Klassentreffen": Stimmen im richtigen Raum, echte Geraeusche, eigene Musik.   KLAENGE=<ordner[:ordner2]> python3 ton-klassentreffen.py <build> [von bis]  -> roh.wav
Liest aus <build>: plan.json, spur_<figur>.wav, szenen.json ([[t, ort], ...]; ort: aula flur klasse treppe gang keller morgen schwarz).
Zeiten der Ereignisse: 1. plan.json["ton"][NAME] = Sekunde oder [Sekunden], 2. plan.json["zeilen"][NAME]["a"], 3. sonst Schaetzung am Satz (Tabelle ANKER). Was geschaetzt ist, steht am Ende in der Ausgabe.
Schritte: plan.json["schritte"] = [[t, boden(holz|stein|treppe), pan, naehe 0..1], ...], ein Eintrag je Fussaufsatz (Felix nie, erst am Schluss: SCHRITTE_FELIX).
Leitmotiv: sieben Toene. Den ganzen Film ueber fehlt der siebte, erst auf „Sieben.“ erklingt er. Felix' Stimme hat als einzige keinen Raumhall, bis alle ihn sehen."""
import json, sys, os, re, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); R = np.random.default_rng(7); F4 = np.float32
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge').split(':')
# ---------------------------------------------------------------- Werkzeug
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
zeit = lambda d: np.arange(int(d*SR))/SR
def raute(x, ein=.004, aus=.03):
    x = np.array(x, F4); a, b = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
_k = {}
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    """Aufnahme, einkanalig, Spitze 1, Ausschnitt in Sekunden"""
    if name not in _k:
        p = next((f'{d}/{n}.ogg' for d in KD for n in (name, 'klassentreffen_' + name) if os.path.exists(f'{d}/{n}.ogg')), None)
        if not p: raise SystemExit('Klang fehlt: ' + name)
        x, s = sf.read(p, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[name] = x/np.abs(x).max()
    x = _k[name][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi) if lo or hi else x, ein, aus)
RAUM = {'aula': (2.1, 3600, .20), 'morgen': (2.1, 3600, .20), 'flur': (1.6, 3800, .24), 'klasse': (.7, 4600, .13), 'treppe': (1.4, 3400, .26), 'gang': (1.1, 3000, .22), 'keller': (.8, 2800, .20), 'schwarz': (1.2, 3000, .2)}; _r = {}
def fahne(ort, seite):
    if (ort, seite) not in _r:
        d, hell, _ = RAUM[ort]; g = np.random.default_rng(len(_r) + 20); z = zeit(d); h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 160, hell); h[:int(.009*SR)] = 0
        for q in range(5): h[int((.011 + .009*q + .004*seite + g.random()*.006)*SR)] += 6*.7**q
        _r[ort, seite] = (h/np.sqrt((h**2).sum())).astype(F4)
    return _r[ort, seite]
def leg(ziel, t, x, g=1, pan=0, ort=None, nass=1):
    """legt x an Stelle t; ort = Raumhall des Ortes, nass = Staerke"""
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414
    if ort and nass: w = RAUM[ort][2]*nass; y = np.stack([oaconvolve(x, fahne(ort, s))*w*(1 - .4*abs(pan)) for s in (0, 1)], 1); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    else: y = np.stack([x*l, x*r], 1)
    i = int(t*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
def kurve(pts, n=None):
    p = sorted(pts); return np.interp(np.arange(0, N, 480)/SR, [q[0] for q in p], [q[1] for q in p])
hoch = lambda k: np.interp(np.arange(N), np.arange(len(k))*480, k).astype(F4)
wo = lambda t: next((o for s, o in reversed(SZ) if s <= t + .01), SZ[0][1])
# ---------------------------------------------------------------- Saetze und Ereignisse
norm = lambda s: re.sub(r'[^a-zäöüß0-9 ]', '', s.lower().replace('’', '').replace("'", '')); SATZ = [(k, z, norm(' '.join(w['t'] for w in z['w']))) for k, z in sorted(Z.items(), key=lambda q: q[1]['a']) if z.get('w')]
def satz(t, wer=None):
    q = norm(t); A = [(z, s) for k, z, s in SATZ if (s + ' ').startswith(q + ' ') and (wer is None or z['wer'] == wer)]; L = [z for z, s in A if s == q] or [z for z, s in A]
    if len(L) > 1: print('mehrdeutig:', t, [z['a'] for z in L])
    if not L: raise SystemExit('Satz nicht gefunden: ' + t)
    return L[0]
def wort(t, i): return satz(t)['w'][i]['a']
ANKER = {  # Ereignis: (Satzanfang, 'a' Beginn | 'b' Ende, Abstand)
 'TITEL': ('Moment. Wenn', 'b', .9), 'KARTE': ('Auf meiner Karte', 'a', -1.0), 'MIRIAM_TUER': ('Entschuldigt', 'a', -2.6), 'MIRIAM_STUHL': ('Miriam! Du', 'a', -.9), 'WEIN2': ('Setz dich', 'b', .2), 'FLASCHE_AB': ('Für mich auch', 'b', .5), 'ANSTOSSEN': ('So! Auf uns', 'b', .15), 'GLAESER_AB': ('Das stand schon', 'b', .4), 'TUER_KNALLT': ('Das stand schon', 'b', 1.6), 'SCHLOSS1': ('Das stand schon', 'b', 3.3),
 'KLINKE': ('Abgeschlossen', 'a', -1.7), 'HANDY': ('Kein Netz', 'a', -.8), 'FOTO': ('Leute', 'a', -1.0), 'STILLE_FOTO': ('Und wer ist das', 'b', .1), 'FOTO_WEITER': ('Zeig mal', 'b', .4), 'KLINGEL': ('Das geht nicht', 'a', -4.0), 'SEITENTUER': ('Da oben ist', 'a', -3.4),
 'FLUR_AN': ('War einer', 'a', -5.0), 'FLUR_AUS': ('Das ist unser', 'a', -.8), 'HAKEN': ('Lasst uns', 'b', 1.2), 'KLASSE_TUER': ('Da seid ihr', 'a', -1.6), 'TAFEL1': ('Es ist alles', 'b', .7), 'SCHLAEGE': ('Die Kreide ist', 'b', .8), 'SCHRANK_AUF': ('Die Kreide ist', 'b', 4.8), 'BUCH': ('Die Kreide ist', 'b', 5.6), 'BLAETTERN': ('Hier fehlt', 'a', -2.4), 'BUCH_ZU': ('Du kannst', 'b', .5), 'LICHT_AUS': ('Du kannst', 'b', 1.3), 'KREISCHEN': ('Du kannst', 'b', 2.0),
 'LICHT_AN': ('Marco. Was', 'a', -2.4), 'KRAGEN': ('Du hast uns', 'b', .1), 'SCHLUESSEL': ('Du hast uns', 'b', 1.3), 'FENSTER': ('Felix', 'b', .6),
 'MAENNCHEN': ('Er war neunzehn', 'a', -3.0), 'MAENNCHEN2': ('Ich hab abgeschlossen', 'b', .1), 'WISCHEN': ('Und wir haben nicht', 'b', .5), 'ROHR': ('Seine Mutter', 'b', 1.6), 'AUFHEBEN': ('Diesmal', 'a', -1.6),
 'TREPPE_AN': ('Sechsundzwanzig', 'a', -5.0), 'TREPPE_AUS': ('Ich will da', 'a', -.8), 'SCHRANK1': ('Weg da', 'b', .05), 'EINSTECKEN': ('Leer', 'a', -9.0), 'SCHLOSS2': ('Leer', 'a', -7.6), 'STAHLTUER_AUF': ('Leer', 'a', -5.4),
 'STILLE_FUENF': ('Aber wir waren', 'b', .05), 'KLAPPHANDY': ('Das ist Felix', 'a', -3.2), 'HANDY_AUS': ('Am Samstag. Du', 'b', .3), 'STAHLTUER_ZU': ('Ihr hättet', 'b', 1.2), 'SCHLOSS3': ('Ihr hättet', 'b', 2.4), 'FAUST': ('Der Schlüssel. Der', 'b', .4), 'LAMPE_FAELLT': ('Der Schlüssel. Der', 'b', 3.6), 'SCHUH': ('Er ist nie', 'a', -2.2), 'FUESSE': ('Er ist nie', 'b', 1.0),
 'TAFEL2': ('Sechs. Wir', 'a', -3.4), 'FALSCH': ('Sechs. Wir', 'b', .5), 'LAMPE_AUS': ('Durchzählen', 'a', -1.4), 'TROPFEN': ('Sieben', 'a', -1.3), 'LAMPE_AN': ('Sieben', 'b', .9), 'RUECKBLENDE': ('Den ganzen Abend', 'a', -12.0),
 'GEHT': ('Dann dürfen', 'b', .8), 'STAHLTUER_AUF2': ('Klar. In', 'a', -2.4), 'STAHLTUER_ZU2': ('Klar. In', 'b', .9), 'SCHLOSS4': ('Klar. In', 'b', 2.4), 'FAUST2': ('Felix! Mach', 'a', -.9), 'SCHRITTE_FELIX': ('Keine Sorge', 'b', .3), 'SCHRANK2': ('Keine Sorge', 'b', 3.6), 'MORGEN': ('Keine Sorge', 'b', 8.6), 'ROHR2': ('Keine Sorge', 'b', 14.0)}
GESCHAETZT = []
def ev(n):
    v = P.get('ton', {}).get(n)
    if v is None and n in Z: v = Z[n]['a']
    if v is None: s, q, o = ANKER[n]; v = satz(s)[q] + o; GESCHAETZT.append(n)
    return [float(x) for x in (v if isinstance(v, list) else [v])]
E = {n: ev(n) for n in ANKER}; e = lambda n, d=0: E[n][0] + d
st = np.zeros((N, 2), F4); fx = np.zeros((N, 2), F4); bett = np.zeros((N, 2), F4); mus = np.zeros((N, 2), F4)
# ---------------------------------------------------------------- Stimmen
PAN = dict(kai=-.10, vera=.12, steffi=-.16, marco=.16, dennis=.08, miriam=0, felix=0); SPUR = {n: sf.read(f'{B}/spur_{n}.wav', dtype='float32')[0] for n in {z['wer'] for _, z, _ in SATZ}}
wand = lambda x: filt(x, 90, 1000)*1.1 + filt(x, 1000, 3200)*.34       # durch die Stahltuer, bleibt verstaendlich
sieben = satz('Sieben')['a']; draussen = satz('Keine Sorge')['a'] - .05
for k, z, s in SATZ:
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .06)*SR)], .008, .03); ort = wo((z['a'] + z['b'])/2); nass = 1.; g = 1.
    if z['wer'] == 'felix': nass = .10 if z['a'] < sieben else .45
    if s.startswith('dann rufen wir'): nass = 2.2
    if z['a'] >= draussen: nass = .8        # Kamera steht mit Felix draussen im Gang: er klar, die Faeuste dumpf
    if s.startswith('sieben'): nass = 0.; g = 1.06
    leg(st, z['a'] - .04, x, g, PAN.get(z['wer'], 0), ort, nass)
# Rueckblende: drei alte Tonstellen, je 4 s (RUECKBLENDE darf auch drei Zeiten enthalten)
RB = E['RUECKBLENDE'] if len(E['RUECKBLENDE']) == 3 else [e('RUECKBLENDE', i*3.1) for i in range(3)]
RUECK = [(RB[0] + 1.6, 'Für mich auch', 'felix', 0, .85, None), (RB[1] + .05, 'Zeig mal', 'felix', 0, .85, None), (RB[2], 'Ich war auch', 'felix', 0, .85, None), (P.get('ton', {}).get('HALLO', RB[2] + 2.7) + .15, 'Dann rufen wir', 'steffi', 4, .34, 1500)]   # Versatz wie im Bild; zuletzt ihr Rufen, fern
for t, q, wer, w, g, hi in RUECK: z = satz(q); a = z['w'][w]['a'] - .04; x = raute(SPUR[wer][int(a*SR):int((z['b'] + .06)*SR)], .02, .04); leg(st, t, filt(x, 200, hi) if hi else x, g, 0, 'klasse' if q == 'Ich war auch' else 'aula', 2.6)
h = st.mean(1)[::48]**2; n5 = np.hanning(121); h = np.sqrt(np.convolve(h, n5/n5.sum(), 'same')); duck = 1 - np.clip(h/.055, 0, 1); duck = np.interp(np.arange(N), np.arange(len(duck))*48, duck).astype(F4)[:, None]   # 1 = niemand spricht
# ---------------------------------------------------------------- Grundton der Orte
GR = {'aula': [('regen_fenster', .070, 200, 6000), ('wind', .030, 80, 700)], 'morgen': [('wind', .030, 80, 900)], 'flur': [('regen_fenster', .042, 150, 2600), ('wind', .050, 80, 800)], 'klasse': [('regen_fenster', .055, 200, 4500), ('neonroehre', .012, 90, 5000)], 'treppe': [('keller_raumton', .05, 40, 3000), ('wind', .030, 60, 400)], 'gang': [('keller_raumton', .070, 40, 5000)], 'keller': [('keller_raumton', .075, 40, 5000)], 'schwarz': []}
def endlos(name, d, start, lo, hi):   # lange Flaeche aus einer Aufnahme, weich ueberblendet, jedes Mal anderer Einstieg
    x = K(name, lo=lo, hi=hi, ein=0, aus=0); x = x/np.sqrt((x**2).mean() + 1e-12)*.25; n = int(d*SR); u = int(1.5*SR); y = np.zeros(n + u, F4); i = 0; q = int(start*SR) % max(1, len(x) - 4*u)
    while i < n:
        s = x[q:].copy(); s = s[:n + u - i]; a = min(u, len(s)//2); s[-a:] *= np.sqrt(np.linspace(1, 0, a)); 
        if i: s[:a] *= np.sqrt(np.linspace(0, 1, a))
        y[i:i + len(s)] += s; i += max(len(s) - u, 1); q = 0
    return y[:n]
sz = SZ + [[D, 'ende']]; dunkel = [(e('LICHT_AUS'), e('LICHT_AN'))]
for i, ((t0, o), (t1, _)) in enumerate(zip(sz, sz[1:])):
    if t1 - t0 < .05: continue
    for j, (n, g, lo, hi) in enumerate(GR.get(o, [])):
        for s in (0, 1): x = endlos(n, t1 - t0 + .12, i*3.7 + s*6.1 + j, lo, hi); x = raute(x, .06, .12); a = int(t0*SR); x = x[:N - a]; bett[a:a + len(x), s] += x*g
# ---------------------------------------------------------------- Geraeusche
def G(t, x, g, pan=0, nass=1, ort=None): leg(fx, t, x, g, pan, ort or wo(max(0, t)), nass)
def schlag(f=44, d=1.8, hart=.35): z = zeit(d); return raute(np.sin(2*np.pi*(f*z + 34*(1 - np.exp(-z*22))/22))*np.exp(-z*3) + hart*filt(R.standard_normal(len(z))*np.exp(-z*26), 60, 1300), .001, .2)
w0 = satz('Moment. Wenn')['a']; G(0, K('wein_eingiessen', .45, max(1.0, min(2.9, w0 + .1 + .45)), aus=.25), .34, -.05, .4)
for t, d in ((0, 14.), (e('MIRIAM_TUER', 3), 13.)): G(t, K('kerzen_flackern', 0, d, lo=200, ein=.5, aus=2), .030, .2, .3)
G(e('KARTE'), K('papier', .2, 1.1), .10, .1); G(e('MIRIAM_TUER'), K('tuer_knarrt', 0, 2.6, aus=.4), .22, .25, 1.4); G(e('MIRIAM_TUER', .5), K('wind', 4, 8, ein=.6, aus=1.5), .16, .25); G(e('MIRIAM_TUER', .8), K('kerzen_flackern', 0, 4, ein=.1, aus=1), .16, -.1, .3); G(satz('Entschuldigt')['b'] + .15, K('tuer_zu'), .22, .25, 1.4)
G(e('MIRIAM_STUHL'), K('stuhl_1'), .20, .1); G(e('MIRIAM_STUHL', .5), K('stoff', 0, .8), .07)
for i, t in enumerate(E['WEIN2'] if len(E['WEIN2']) > 1 else [e('WEIN2'), e('WEIN2', 2.4)]): G(t, K('wein_eingiessen', .5 + .9*(i % 2), 1.9 + .9*(i % 2), aus=.2, tempo=1 + .05*(i % 3 - 1)), .20, -.2 + .2*(i % 3), .5)
G(e('FLASCHE_AB'), K('weinglas_4', hi=1800), .22, -.1); G(e('FLASCHE_AB'), schlag(95, .22, .9), .10, -.1, .3)
for t, n, g in ((0, 'weinglas_1', .30), (.16, 'weinglas_2', .24), (.37, 'weinglas_3', .22)): G(e('ANSTOSSEN', t), K(n), g, .3*(t*5 - 1), .9)
for i in range(4): G(e('GLAESER_AB', i*.21 + .05*(i % 2)), K('weinglas_4', hi=3500, tempo=1 + .06*i), .11, -.4 + .25*i, .6)
G(e('TUER_KNALLT', -.02), K('fluegeltuer_knallt', .38), .85, .2, .7); G(e('TUER_KNALLT'), schlag(40, 2.2), .42); G(e('TUER_KNALLT', .05), K('kerzen_flackern', 2, 5, aus=1.5), .14, -.1, .3); G(e('SCHLOSS1'), K('riegel_1'), .42, .2, 1.8); G(e('SCHLOSS1', .02), schlag(52, 1.2, .1), .2)
for t in E['KLINKE']: G(t, K('klinke_ruettelt', 0, 1.6, aus=.2), .40, .2, 1.2)
G(e('HANDY'), K('stoff', .4, 1.1), .08, .1); G(e('FOTO'), K('weinglas_4', hi=3000), .13); G(e('FOTO', .45), K('papier', 0, .8), .13, 0, .5); G(e('FOTO_WEITER'), K('papier', 1.2, 2.3), .12, 0, .5)
G(e('STILLE_FOTO'), K('wanduhr', 0, min(6., max(2., satz('Das Gesicht ist')['a'] - e('STILLE_FOTO') + 2.5)), ein=.05, aus=1), .10, -.4, 1.5)
# Schulklingel: aus einem Anschlag gebautes Schrillen, 3 Sekunden, dann Ausklang
gl = K('schulklingel', 0, 1.5, aus=.8); d = 3.0; y = np.zeros(int((d + 2)*SR), F4); t = 0; i = 0
while t < d: q = gl[int(.0*SR):]*(.82 + .18*R.random()); a = int(t*SR); y[a:a + len(q)] += q[:len(y) - a]; t += 1/17.5 + R.normal(0, .0012); i += 1
y /= np.abs(y).max(); G(e('KLINGEL'), y, .62, .1, 1.3); G(e('KLINGEL'), schlag(46, 1.6, .5), .3)
G(e('SEITENTUER'), K('tuer_knarrt', .3, 4.0, aus=.5), .26, -.45, 1.4)
# Schritte: sechs Leute gehen, nie sieben
VAR = {'holz': ['schritt_holz_%d' % i for i in (1, 2, 3, 4)], 'stein': ['schritt_stein_%d' % i for i in (1, 2, 3, 4)], 'treppe': ['schritt_stein_%d' % i for i in (3, 1, 4, 2)]}; letzt = {}
def schritt(t, b, pan, nah, ort=None):
    L = [v for v in VAR[b] if v != letzt.get(b)]; v = L[R.integers(len(L))]; letzt[b] = v; G(t, K(v, tempo=1 + R.normal(0, .05), hi=2200 + 5000*nah), .10 + .20*nah, pan, 1.5 - .7*nah, ort)
SCH = P.get('schritte')
if not SCH:
    GESCHAETZT.append('schritte'); SCH = []
    for a, b, bo in ((e('FLUR_AN'), e('FLUR_AUS'), 'stein'), (e('TREPPE_AN'), e('TREPPE_AUS'), 'treppe')):
        for p in range(6):
            t = a + .13*p + R.random()*.2; s = .56 + .02*p
            while t < b: SCH.append([t, bo, -.4 + .16*p, .85 - .13*p]); t += s + R.normal(0, .02)
for q in SCH: schritt(*q[:4])
G(e('HAKEN'), K('stoff', 0, .9, lo=900), .09, .3, .6); G(e('KLASSE_TUER'), K('tuer_knarrt', 0, 1.9, aus=.3, tempo=1.15), .22, 0, .8)
G(e('TAFEL1'), schlag(41, 2.0, .15), .3); G(e('SCHLAEGE', -.62), K('schlaege_schrank', 0, 2.6), .80, .35, 1.0)
for i, t in enumerate((0, .62, 1.24)): G(e('SCHLAEGE', t), schlag(58, .6, .1), .22, .3)
G(e('SCHRANK_AUF'), K('tuer_knarrt', 2.6, 3.4, tempo=1.7), .34, .35, .8); G(e('BUCH', -.92), K('buch_faellt', .5, 2.4), .70, .3, .9); G(e('BUCH'), schlag(50, 1.0, .3), .25)
for i in range(3): G(e('BLAETTERN', i*.75), K('papier', .1 + i*.95, .9 + i*.95), .17, .05, .5)
G(e('BUCH_ZU', -.90), K('buch_faellt', .6, 2.2, hi=2600), .42, 0, .8); G(e('LICHT_AUS'), K('lichtschalter_2'), .30, 0, 1); G(e('LICHT_AUS'), K('stromausfall_1', 0, 2.2, aus=1), .26); G(e('KREISCHEN'), K('kreide_kreischt', .15), .34, -.1, 1.2)
G(e('LICHT_AN'), K('lichtschalter_4'), .30, 0, 1); G(e('LICHT_AN', .02), K('neonroehre', 0, 1.4, aus=.9), .10); G(e('LICHT_AN'), schlag(40, 2.2, .3), .36)
G(e('KRAGEN'), K('stoff', 0, 1.4), .30, .05, .6); G(e('KRAGEN', .5), K('stoff', 1.4, 2.6), .24, .05, .6); G(e('SCHLUESSEL', -1.0), K('schluessel_faellt', .0), .60, .1, 1.0)
G(e('FENSTER', 0), K('fenster_auf', .55, 9, aus=4), .55, .4, .6); G(e('FENSTER'), schlag(44, 1.6, .7), .34, .3)
G(e('MAENNCHEN'), K('kreide_schreibt', .8, 7.6), .42, -.1, .8); G(e('MAENNCHEN2'), K('kreide_schreibt', 2.6, 5.4, tempo=1.06), .34, -.1, .8); G(e('WISCHEN'), K('stoff', 0, 2.6, lo=700, tempo=.8), .17, -.1, .8)
def rohr(t, g, nass=1): G(t, K('rohr_klopfen', 0, 5.4, lo=70, aus=1.2), g, -.35, nass)
rohr(e('ROHR'), .50, 1.2); G(e('AUFHEBEN'), K('schluesselbund_2', 0, .7, aus=.2), .16, 0, .7)
# Klopfen im Keller: wird beim Hinuntergehen lauter, verstummt auf der letzten Stufe
t = e('TREPPE_AN', -.5); i = 0; ende = e('TREPPE_AUS', -.2)
while t < ende - .25: q = (t - e('TREPPE_AN'))/(ende - e('TREPPE_AN')); G(t, K('rohr_klopfen', 1.9 if i % 3 else 0, 3.1 if i % 3 else 1.2, hi=900 + 4500*max(0, q), aus=.3), .10 + .30*max(0, q)**1.3, 0, 1.6); t += 1.5; i += 1
G(e('SCHRANK1'), K('schrank_schrammt', .55, 3.4), .60, -.1, 1); G(e('SCHRANK1', .1), K('schaufel_holz_1', hi=900), .15)
G(e('EINSTECKEN'), K('schluessel_dreht', 0, 1.1), .30, 0, .6)
def schloss(t, g, nass=1): G(t - .05, K('schloss_zweimal', 0, 1.0, aus=.3), g, .05, nass); G(t + .85, K('schloss_zweimal', 4.25, 5.6, aus=.4), g*.95, .05, nass)
schloss(e('SCHLOSS2'), .48, .8); G(e('STAHLTUER_AUF'), K('stahltuer_oeffnet', .8, 5.4, aus=.6), .44, .05, 1.2); G(e('STAHLTUER_AUF', .2), schlag(36, 2.6, .1), .3)
# Klapphandy klingelt, bis Dennis' Gestaendnis heraus ist; unter den Saetzen leiser
t = e('KLAPPHANDY'); i = 0
while t < e('HANDY_AUS') - .5:
    d = min(3.3, e('HANDY_AUS') - t); leise = 1 if i == 0 else .30
    G(t, K('klapphandy', .75, .75 + d, lo=350, aus=.05), .40*leise, .05, .8); t += 3.55; i += 1
G(e('STAHLTUER_ZU'), K('stahltuer_1', 0, 3.4, aus=.8), .62, .1, .9); G(e('STAHLTUER_ZU'), K('fluegeltuer_knallt', .38, 2.4, hi=1500), .55, .1, .6); G(e('STAHLTUER_ZU'), schlag(36, 2.6, .6), .50); schloss(e('SCHLOSS3'), .50, 1.1)
G(e('FAUST', 0), K('faeuste_stahl', 0, 3.4), .52, .15, 1); G(e('LAMPE_FAELLT', 0), K('lampe_faellt', 0, 4.6), .46, -.1, 1); G(e('SCHUH'), schlag(33, 3.4, .1), .52)
G(e('TAFEL2'), K('kreide_schreibt', .8, 3.9, tempo=1.1), .55, -.2, 1.1); G(e('FALSCH'), K('kreide_schreibt', 3.3, 5.3, tempo=1.25), .44, -.2, 1.1); G(e('FALSCH', 1.3), schlag(38, 2.2, .3), .36)
for t in (-.5, -.33, -.1): G(e('LAMPE_AUS', t), K('lichtschalter_2', hi=5000), .10, 0, .5)
G(e('LAMPE_AUS'), K('lichtschalter_4'), .30, 0, .8); G(e('LAMPE_AUS'), K('stromausfall_1', 0, 1.6, aus=.9), .20)
def tropfen(t, g): G(t, K('wassertropfen_1', 0, 1.2, aus=.4), g, -.3, 2.0)
tropfen(e('TROPFEN'), .34)
for t in np.arange(e('STAHLTUER_AUF', 5), e('LAMPE_AUS'), 7.3): tropfen(t + R.random()*2, .06)
G(e('LAMPE_AN'), K('lichtschalter_2'), .34, 0, .8); G(e('LAMPE_AN'), schlag(34, 3.6, .4), .62)
for i, t in enumerate(RB): G(t - .35, K('sog_schnitt_%d' % (i + 1), aus=.2), .16)
G(e('STAHLTUER_AUF2'), K('stahltuer_oeffnet', 1.0, 4.6, aus=.4), .36, .1, 1.2); G(e('STAHLTUER_ZU2'), K('stahltuer_2', 0, 3.4, aus=.8), .56, .1, .9); G(e('STAHLTUER_ZU2'), schlag(36, 2.6, .5), .46); schloss(e('SCHLOSS4'), .52, 1.1)
f2 = satz('Felix! Mach'); faust = max(e('FAUST2'), e('STAHLTUER_ZU2', .35)); G(faust, K('faeuste_stahl', .5, .5 + min(3.4, max(.5, draussen - faust))), .46, 0, 1); G(max(draussen, f2['b']) + .05, wand(K('faeuste_stahl', 0, 3.4, aus=.8)), .34, 0, 1.4)
FELIX = [1.16, 1.66, 2.20, 2.66, 3.16, 3.62, 4.08, 4.58, 5.08, 5.62, 6.16, 6.79]   # Fussaufsaetze ab SCHRITTE_FELIX, im Bild gemessen: zum ersten Mal hoert man ihn
for i, d in enumerate(FELIX): G(e('SCHRITTE_FELIX', d), K(VAR['stein'][(i*3 + i//4) % 4], hi=3600 if i < 5 else 3000 - 260*(i - 5), tempo=1 + .02*(i % 3 - 1)), .30 if i < 5 else .26*.84**(i - 5), 0, 1.0 + .12*i)
for i in range(4): G(e('SCHRITTE_FELIX', 7.35 + .6*i), K(VAR['treppe'][i], hi=1000 - 100*i), .10*.8**i, 0, 2.2, 'treppe')
G(e('SCHRANK2'), K('schrank_schrammt', .55, 3.5, hi=1100, tempo=.95), .55, 0, 1.2)
rohr(e('ROHR2'), .22, 1.8)
G(e('MORGEN'), K('wind', 8, 18, hi=800, ein=1.5, aus=3), .05)
# ---------------------------------------------------------------- Musik
H = lambda n: 440*2**((n - 69)/12)
def klavier(n, d=3.2, g=1.):   # weich gedaempftes, leicht verstimmtes altes Klavier
    f = H(n); z = zeit(d); y = sum(np.sin(2*np.pi*f*h*np.sqrt(1 + .0004*h*h)*(1 + s*.0011)*z + h + s)*np.exp(-z*(1.1 + .75*h)*(f/260)**.4)/h**1.55 for h in range(1, 8) for s in (-1, 1)); return raute((y*.32 + .10*filt(R.standard_normal(len(z))*np.exp(-z*60), 200, 1400))*g, .003, .5)
def streich(ns, d, an=.8, ab=1.2, zitter=.004, hell=2600):
    z = zeit(max(d, .5)); d = max(d, .5); y = np.zeros((len(z), 2))
    for i, n in enumerate(ns):
        f = H(n)
        for s in (0, 1): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(4.6 + i*.41 + s*.23)*z + i*2) + .0017*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.2 for h in range(1, 9))
    return filt(y*(np.clip(z/an, 0, 1)**1.5*np.clip((d - z)/ab, 0, 1))[:, None], 90, hell)/len(ns)
def M2(t, y, g): i = int(max(0, t)*SR); y = y[:max(0, N - i)]; mus[i:i + len(y)] += (y*g).astype(F4)
MOTIV = [(0, 69), (.62, 72), (1.24, 76), (1.86, 74), (2.48, 72), (3.10, 71)]; SIEBTER = 69   # a c e d c h ... (a)
def motiv(t, g, ganz=False, hoeher=0, tempo=1.):
    for o, n in MOTIV + ([(3.95, SIEBTER)] if ganz else []): leg(mus, t + o*tempo, klavier(n + hoeher), g, .15*np.sin(o*2), 'aula', 1.6)
# Fundament: tiefer Ton mit langsamer Schwebung, Staerke folgt der Geschichte
S = satz; st_k = kurve([[0, .55], [e('TITEL'), .9], [S('Auf meiner Karte')['a'], .45], [S('So! Auf uns')['a'], .30], [e('TUER_KNALLT', -.3), .25], [e('TUER_KNALLT'), 1.1], [S('Doch nicht')['b'], .6], [S('Und wer ist das')['a'], .7], [e('STILLE_FOTO'), .12], [S('Kenne ich nicht')['b'], .6], [e('KLINGEL', -.2), .7], [e('KLINGEL'), .2], [e('SEITENTUER'), 1.0], [e('FLUR_AN', 2), .55], [e('FLUR_AUS'), .8], [e('SCHLAEGE', -.6), .7], [e('SCHLAEGE', -.4), .10], [e('BUCH'), 1.0], [S('Hier fehlt')['b'], .9], [e('BUCH_ZU'), 1.1], [e('KREISCHEN'), .3], [e('LICHT_AN'), 1.2], [S('Du hast uns')['a'], 1.3], [e('SCHLUESSEL', -.2), 1.2], [e('SCHLUESSEL'), .10], [S('Du hast ihn')['b'], .5], [S('Einer muss')['a'], .7], [satz('Felix', 'miriam')['a'], .15], [e('FENSTER'), 1.0], [e('MAENNCHEN'), .5], [S('Drei Tage')['a'], .7], [S('Ich war auch')['a'], .4], [e('ROHR', -.4), .10], [e('ROHR', 5), .6], [e('TREPPE_AN'), .7], [e('TREPPE_AUS', -.3), 1.2], [e('TREPPE_AUS'), .25], [S('Du hast was')['a'], .8], [e('SCHRANK1', 3), 1.0], [e('STAHLTUER_AUF', 3), 1.3], [S('Leer')['a'], .5], [S('Er ist nicht da')['a'], .3], [S('Striche')['a'], .6], [e('STILLE_FUENF', -.05), 1.0], [e('STILLE_FUENF', .1), 0], [S('Er hat geschlafen')['a'], 0], [e('KLAPPHANDY'), .4], [S('Weil ich')['a'], .8], [e('HANDY_AUS'), .9], [e('STAHLTUER_ZU'), 1.2], [e('SCHUH'), .9], [e('FUESSE', 6), 1.3], [e('TAFEL2'), .8], [e('LAMPE_AUS', -.1), 1.2], [e('LAMPE_AUS', .1), .25], [S('Sechs', 'miriam')['b'], .10], [S('Sechs', 'miriam')['b'] + .4, 0], [sieben, 0], [e('LAMPE_AN', -.05), 0], [e('LAMPE_AN', .3), 1.3], [e('RUECKBLENDE'), .9], [S('Den ganzen Abend')['a'], .5], [S('Dann dürfen')['a'], .4], [e('STAHLTUER_ZU2'), 1.2], [f2['a'], 1.3], [draussen, .5], [e('SCHRANK2', 3), .9], [e('MORGEN', -.3), .4], [e('MORGEN', .5), .12], [D, .15]])
stk = hoch(st_k); T = np.arange(N, dtype=np.float32)/SR
for s in (0, 1):
    y = np.zeros(N, F4)
    for f, v, g in ((36.71, .05, 1), (55, .07, .7), (73.42, .09, .45), (77.78, .055, .13), (110, .13, .16), (116.54, .06, .10)): y += (np.sin((2*np.pi*f*(1 + .0011*s)*np.arange(N)/SR + s*2 + 2*np.sin(2*np.pi*v*T + s))) * g).astype(F4)
    mus[:, s] += np.tanh(y*.8)*stk*.060
del T
motiv(e('TITEL', .3), .10); M2(e('TITEL', .2), streich([45, 52, 57], 4.6, 1.4, 1.8, hell=1500), .06)
M2(e('TUER_KNALLT'), streich([45, 46, 52], 5.0, .05, 3.0, .005, 2200), .10); M2(S('Und wer ist das')['b'], streich([69, 70], 4.5, 2.2, 1.6, .003, 3000), .022)
M2(S('Er hat den Arm')['b'], streich([50, 53, 57, 58], max(1.2, e('KLINGEL') - S('Er hat den Arm')['b']), 1.2, .05, .006, 3400), .085); M2(e('SEITENTUER', .5), streich([38, 45, 46], 5, 1.5, 2, .004, 1600), .09)
for t in np.arange(e('FLUR_AN', 1), e('FLUR_AUS') - 4, 9.5): leg(mus, t, klavier(45, 4), .075, -.2, 'flur', 2)
motiv(e('HAKEN'), .055, hoeher=0, tempo=1.15); M2(e('TAFEL1'), streich([57, 58, 63], 3.6, .1, 2.6, .006, 3000), .060)
M2(e('SCHLAEGE', 1.8), streich([62, 63, 68], max(1., e('SCHRANK_AUF') - e('SCHLAEGE', 1.8)), 1.6, .05, .008, 4200), .060); M2(e('SCHRANK_AUF'), streich([69, 70, 75, 76], 1.1, .01, .7, .012, 5000), .10)
M2(e('BLAETTERN'), streich([45, 48, 52, 53], S('Wer')['a'] - e('BLAETTERN'), 2.5, 1.5, .004, 1900), .080); M2(e('LICHT_AN'), streich([50, 56, 57, 62], 3.4, .02, 2.4, .008, 3600), .100)
M2(S('Das ist nicht')['a'], streich([45, 46], S('Du hast uns')['b'] - S('Das ist nicht')['a'], 4, .3, .005, 2200), .075); M2(S('Einer muss')['a'], streich([57, 60, 64], satz('Felix', 'miriam')['a'] - S('Einer muss')['a'], 2.5, .6, .003, 2200), .055)
leg(mus, satz('Felix', 'miriam')['b'] + .05, klavier(69, 5), .14, 0, 'klasse', 3)
ge = e('MAENNCHEN', .5); motiv(ge, .070, tempo=1.3); motiv(S('Und dann sind')['a'] - .2, .035, hoeher=-12, tempo=1.5)
AK = [(45, 52, 60), (41, 48, 57), (43, 50, 59), (40, 47, 56)]; t = S('Er war neunzehn')['a']; i = 0; bis = e('ROHR', -.6)
while t < bis - 3: d = min(9.5, bis - t); M2(t, streich(AK[i % 4], d + .8*(d > 9), 2.6, 2.0, .003, 1700), .068); t += 8.7; i += 1
M2(S('Diesmal')['b'], streich([45, 52, 57], 4.5, .6, 3, .003, 2000), .075); M2(e('TREPPE_AN', 4), streich([38, 39, 45], max(3, e('TREPPE_AUS') - e('TREPPE_AN', 4)), 5, .05, .005, 1900), .10)
M2(e('SCHRANK1', 2), streich([45, 46, 51, 52], max(3., S('Leer')['a'] - e('SCHRANK1', 2) - .3), 6, .2, .006, 3000), .105); M2(S('Er ist nicht da')['a'], streich([57, 60, 64, 69], S('Dann hat er')['b'] - S('Er ist nicht da')['a'] + 1.6, 1.8, 2, .003, 2400), .065); motiv(S('Dann hat er')['b'] + .1, .050)
M2(S('Eins, zwei, drei')['a'], streich([62, 63, 69], e('STILLE_FUENF') - S('Eins, zwei, drei')['a'], 5, .03, .006, 3800), .065)
M2(S('Weil ich')['a'], streich([40, 47, 48], S('Ihr hättet')['a'] - S('Weil ich')['a'], 5, 1, .004, 2000), .085); M2(e('STAHLTUER_ZU'), streich([44, 45, 51, 57], 4, .02, 2.6, .008, 3400), .11)
M2(e('SCHUH'), streich([33, 40, 45, 46], max(4, e('FUESSE') - e('SCHUH')) + 1, 1.4, 1.5, .004, 1700), .12); M2(e('FUESSE'), streich([57, 58, 63, 64, 69], max(3, e('TAFEL2') - e('FUESSE')), 6, .04, .008, 4600), .100)
def herz(a, b, g0, g1, s0, s1):
    t = a
    while t < b: q = (t - a)/(b - a); z = zeit(.24); x = np.sin(2*np.pi*(52*z + 1.2*(1 - np.exp(-z*30))))*np.exp(-z*16); [leg(mus, t + o, x, g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.2, .7))]; t += s0 + (s1 - s0)*q
herz(e('LICHT_AN'), e('SCHLUESSEL', -.6), .12, .26, .95, .62); herz(e('LAMPE_AUS', .8), S('Sechs', 'miriam')['b'] - .1, .20, .36, .98, .80); herz(e('FUESSE'), e('TAFEL2'), .14, .30, .95, .68)
# Durchzaehlen: jede Zahl ein Ton des Motivs, beim sechsten bricht es ab. Der siebte gehoert Felix.
for (o, n), q in zip(MOTIV, ('Durchzählen', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs')): z = S(q) if q != 'Sechs' else satz('Sechs', 'miriam'); leg(mus, z['w'][-1]['a'] if q == 'Durchzählen' else z['a'], klavier(n - 12, 3), .11, 0, 'keller', 1.6)
leg(mus, sieben + .12, klavier(SIEBTER - 12, 7), .17, 0, 'aula', 2.4); leg(mus, sieben + .12, klavier(SIEBTER, 7), .10, 0, 'aula', 2.4); M2(e('LAMPE_AN'), streich([33, 40, 45, 52, 57], 8, .15, 5, .004, 2600), .15)
rb = e('RUECKBLENDE'); motiv(rb + .3, .11, ganz=True, tempo=1.9); M2(rb, streich([41, 48, 57, 64], S('Den ganzen Abend')['a'] - rb + 1, 3, 2, .003, 2200), .075)
t = S('Den ganzen Abend')['a'] + .5; bis = S('Dann dürfen')['a']; i = 0
while t < bis - 2.5: M2(t, streich(AK[i % 4], min(9.5, bis - t + 1.5), 2.6, 2.2, .003, 1800), .062); t += 8.7; i += 1
M2(e('STAHLTUER_ZU2'), streich([45, 46, 52, 57, 58], max(3, draussen - e('STAHLTUER_ZU2')), .05, .8, .008, 3800), .125); M2(draussen + 1, streich([33, 45, 52], max(5, e('MORGEN') - draussen - 1), 3, 2.5, .003, 1500), .10)
motiv(e('MORGEN', 1.0), .10, ganz=True, tempo=1.25)
# ---------------------------------------------------------------- Mischung
nah = kurve([[0, 1], [e('STILLE_FUENF'), 1], [e('STILLE_FUENF', .15), .35], [S('Er hat geschlafen')['b'], .45], [e('KLAPPHANDY'), 1], [S('Sechs', 'miriam')['b'], 1], [S('Sechs', 'miriam')['b'] + .3, .25], [sieben, .25], [e('LAMPE_AN'), .9], [D, 1]]); bett *= hoch(nah)[:, None]
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
if os.environ.get('SPUREN'): [sf.write(f'{B}/bus_{n}.wav', x[::4].astype(F4), SR//4) for n, x in (('st', st), ('mus', mus), ('bett', bett), ('fx', fx))]
bg = mus*(.36 + .64*duck) + bett*(.50 + .50*duck) + fx*(.52 + .48*duck); b1 = lambda x: filt(x.mean(1), 300, 4000)
q1, q2 = b1(st), b1(bg); ZIEL = 14; pk = [[0, 1], [D, 1]]   # Untergrund je Satz so weit senken, dass die Stimme ZIEL dB darueber liegt
for k, z, _ in SATZ:
    a, b = int(z['a']*SR), int(z['b']*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - ZIEL
    if f < 0: g = 10**(max(f, -9)/20); pk += [[z['a'] - .22, 1], [z['a'] - .02, g], [z['b'], g], [z['b'] + .35, 1]]
gk = np.ones(N//480 + 1); tk = np.arange(len(gk))*.01
for i in range(2, len(pk), 4): gk = np.minimum(gk, np.interp(tk, [q[0] for q in pk[i:i + 4]], [q[1] for q in pk[i:i + 4]]))
bg *= hoch(gk)[:, None]; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 28)
m = np.tanh(m*1.25)/1.25; n4 = int(1.2*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m = m/max(1, np.abs(m).max())
if len(sys.argv) > 3: m = m[int(float(sys.argv[2])*SR):int(float(sys.argv[3])*SR)]
sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT')
print('Stimme %.1f dB, Musik %.1f, Raum %.1f, Geraeusche %.1f, Spitze %.2f' % (nl(st), nl(mus), nl(bett), nl(fx), np.abs(m).max()))
s1, s2 = b1(st), b1(bg); A = [(k, nl(s1[int(z['a']*SR):int(z['b']*SR)]) - nl(s2[int(z['a']*SR):int(z['b']*SR)]), z) for k, z, _ in SATZ]
print('Saetze mit weniger als 12 dB Abstand:', ' | '.join(f"{k} {d:.0f} dB {z['w'][0]['t']} ({z['a']:.0f}s)" for k, d, z in A if d < 12) or 'keine'); print('geschaetzte Zeiten:', ' '.join(GESCHAETZT) or 'keine')
