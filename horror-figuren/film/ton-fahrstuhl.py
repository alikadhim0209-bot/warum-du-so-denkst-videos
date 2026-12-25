"""Ton fuer "Drei Personen" (fahrstuhl): Stimmen in der Blechkabine, Leitstelle durch die Sprechanlage, echte Geraeusche, Musik des Nutzers. Alle Klaenge aus klaenge/ (ElevenLabs) und klaenge-nutzer/, nichts selbst erzeugt.
KLAENGE=<ordner> python3 ton-fahrstuhl.py <build>  -> roh.wav     Liest plan.json, spur_<figur>.wav, szenen.json (kab = Kabine, zen = Leitstelle, schwarz)."""
import json, sys, os, re, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); R = np.random.default_rng(7); F4 = np.float32
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge').split(':'); ND = os.environ.get('NUTZER', KD[0] + '-nutzer')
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
        p = os.path.join(ND, 'floraphonic-glass-knock-6-189100.mp3') if name is None else None
        if p: _k[None] = (lambda x: x/np.abs(x).max())(np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, F4))
    if name not in _k:
        p = next((f'{d}/{n}.ogg' for d in KD for n in (name, 'klassentreffen_' + name) if os.path.exists(f'{d}/{n}.ogg')), None)
        if not p: raise SystemExit('Klang fehlt: ' + name)
        x, s = sf.read(p, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[name] = x/np.abs(x).max()
    x = _k[name][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi) if lo or hi else x, ein, aus)
RAUM = {'kab': (.38, 5200, .15), 'zen': (.3, 4000, .08), 'schwarz': (1.6, 2600, .3)}; _r = {}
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
def endlos(name, d, start, lo, hi):   # lange Flaeche aus einer Aufnahme, weich ueberblendet, jedes Mal anderer Einstieg
    x = K(name, lo=lo, hi=hi, ein=0, aus=0); x = x/np.sqrt((x**2).mean() + 1e-12)*.25; n = int(d*SR); u = int(1.5*SR); y = np.zeros(n + u, F4); i = 0; q = int(start*SR) % max(1, len(x) - 4*u)
    while i < n:
        s = x[q:].copy(); s = s[:n + u - i]; a = min(u, len(s)//2); s[-a:] *= np.sqrt(np.linspace(1, 0, a)); 
        if i: s[:a] *= np.sqrt(np.linspace(0, 1, a))
        y[i:i + len(s)] += s; i += max(len(s) - u, 1); q = 0
    return y[:n]
wo = lambda t: next((o for s, o in reversed(SZ) if s <= t + .01), SZ[0][1])
T = lambda k, d=0: Z[k]['a'] + d
E_ = lambda k, d=0: Z[k]['b'] + d
SATZ = [(k, z, '') for k, z in sorted(Z.items(), key=lambda q: q[1]['a']) if z.get('w')]
st = np.zeros((N, 2), F4); fx = np.zeros((N, 2), F4); bett = np.zeros((N, 2), F4); mus = np.zeros((N, 2), F4)
RUCK = T('RUCK', 1.0); DR = T('DRUCK', .62); LOS = T('DRUCK', 1.45); DUN = T('DUNKEL'); END = T('ENDE'); SCHW = E_('ENDE'); HEB = T('W3', -.35); ZIE = T('SCHIRM', .05); WEG = T('W4', 1.2)
# ---------------------------------------------------------------- Stimmen
PAN = dict(ben=.14, wolff=-.14, notruf=.05); SPUR = {n: sf.read(f'{B}/spur_{n}.wav', dtype='float32')[0] for n in PAN}
def anlage(x): y = filt(filt(x, 330, None, 3), None, 3300, 3); p = np.abs(y).max() + 1e-9; y = np.tanh(y/p*2.2)*p*.62; return filt(y, 300, 3600)*1.18     # kleiner Lautsprecher
for k, z, _ in SATZ:
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .06)*SR)], .008, .03)
    if z['wer'] == 'notruf': zen = wo((z['a'] + z['b'])/2) == 'zen'; leg(st, z['a'] - .04, anlage(x), .92, 0 if zen else .22, 'kab', .8)
    else: leg(st, z['a'] - .04, x, 1., PAN[z['wer']], 'kab', 1)
h = st.mean(1)[::48]**2; n5 = np.hanning(121); h = np.sqrt(np.convolve(h, n5/n5.sum(), 'same')); duck = 1 - np.clip(h/.055, 0, 1); duck = np.interp(np.arange(N), np.arange(len(duck))*48, duck).astype(F4)[:, None]   # 1 = niemand spricht
# ---------------------------------------------------------------- Grundton: stehende Kabine, sehr leise; mit Fahrt am Anfang und ab dem Dunkel
def flaeche(a, b, name, g, lo, hi, ein=.3, aus=.4, start=3):
    for s in (0, 1): x = raute(endlos(name, b - a, start + s*6.1, lo, hi), ein, aus); i = int(a*SR); x = x[:N - i]; bett[i:i + len(x), s] += x*g
flaeche(0, D, 'keller_raumton', .016, 45, 420, .02, 1.2); flaeche(0, RUCK + .05, 'aufzug_fahrt_2', .060, 60, 1800, .05, .06, 6)
FA = T('N8', -.35); flaeche(FA, END - .1, 'aufzug_fahrt_2', .040, 60, 1500, .8, .5, 9)
# ---------------------------------------------------------------- Geraeusche
def G(t, x, g, pan=0, nass=1, ort='kab'): leg(fx, t, x, g, pan, ort, nass)
def schlag(f=44, d=1.8, hart=.35): return .75*K('schlag_tief', 0, d*f/42, hi=300 + 5000*hart, ein=.001, aus=min(.5, d*.4), tempo=f/42)
G(RUCK - .03, K('aufzug_ruck_1', 0, 3.4, aus=1), .55, 0, .6); G(RUCK, schlag(42, 1.8, .4), .40); G(RUCK + .05, K('neonroehre', 0, 1.5, aus=.6), .07, 0, .6); G(RUCK + .06, K('stoff', 0, 1.0), .10, -.1); G(RUCK + .95, K('neonroehre', 2, 3.2, aus=.8), .04, 0, .5)
G(DR - .01, K('lichtschalter_2', hi=6000), .30, .3, .5); G(DR + .10, K('schwesternruf_1', 0, 1.6, lo=300, hi=3400, aus=.3), .13, .3, .7); G(LOS, K('lichtschalter_4', hi=5000), .16, .3, .5)
G(T('N0', -.16), K('funk_1', 0, .5, lo=300, hi=3400, aus=.2), .09, .22, .5)
for k in ('N2', 'N3', 'N5', 'N8'): G(T(k, -.13), K('funk_4', 0, .22, lo=400, hi=3400, aus=.1), .045, .22, .4)
G(T('W1', -.05), K('stoff', .2, .9), .05, -.15, .5); G(T('B2', .1), K('stoff', 1.0, 1.7), .05, .15, .5); G(T('B3', -.25), K('stoff', 1.6, 2.3), .04, .15, .5)
G(HEB, K('stoff', 0, 1.3), .10, -.15, .5); G(ZIE, K('stoff', .8, 1.8, lo=500), .15, -.12, .5); G(ZIE + .10, K('reissverschluss_1', 0, .5, hi=2600, aus=.2), .05, -.12, .5); G(WEG, K('stoff', 1.4, 2.6), .11, -.15, .5)
G(T('B5', -.15), K('stoff', .2, 1.2), .08, .15, .5); G(T('STARR', -.02), schlag(38, 2.0, .1), .22)
def fuss(t, g, pan, i): G(t, K('schritt_absatz_%d' % (1 + i % 4) if pan < 0 else 'schritt_stein_%d' % (1 + i % 4), hi=2600), g, pan, .8)
for i, (t, g, p) in enumerate(((-.05, .10, -.2), (.25, .09, .2), (.62, .06, -.2), (.80, .06, .2))): fuss(T('STARR', t), g, p, i)
G(T('N3', .3), K('stoff', 0, .8), .04, .1, .5)
for i, (t, g, p) in enumerate(((.62, .12, .2), (1.05, .12, -.2), (1.45, .11, .2), (1.95, .11, -.2), (2.25, .08, .2), (2.65, .08, -.2))): fuss(T('DREH', t), g, p, i + 1)
G(T('DREH', .5), K('stoff', 0, 2.2), .07, 0, .6); G(T('DREH', .1), K('atem_mann', .2, 3.0, aus=.6), .05, .15, .5)
# Enthuellung: der Mann im Spiegel
AUF = T('B8', -.40)
G(AUF - 1.3, K('sog_schnitt_1', 0, 1.35, aus=.03), .13, 0, .4); G(AUF + .04, schlag(36, 2.8, .5), .62); G(AUF + .04, K('schreck', 0, 1.8, hi=7000, aus=.6), .26, 0, .6)
G(T('MANN', .05), schlag(33, 2.4, .15), .34); G(T('MANN', .12), K('station4_schlurfen', 1.0, 2.7, hi=1500, aus=.5, ein=.2), .09, 0, .8)
G(T('LEER', .75), K('stoff', 0, 1.5), .05, -.15, .5); G(T('W6', -.36), schlag(36, 2.2, .3), .36); G(T('W7', -.1), schlag(34, 2.0, .1), .2)
# Hand auf der Schulter, dann Dunkel
G(T('HAND', .1), K('stoff', 0, 1.2, tempo=.8), .09, 0, .6); G(T('HAND', 1.30), K('stoff', 1.6, 2.4), .14, -.05, .5); G(T('HAND', 1.30), schlag(35, 2.0, .15), .36); G(T('HAND', 1.4), K('erschrecken_1', 0, 1.4, aus=.4), .24, -.1, .8)
G(DUN - .42, K('neonroehre', .5, 1.0, aus=.1), .12, 0, .5); G(DUN, K('stromausfall_1', 0, 3.0, aus=1.4), .40, 0, .6); G(DUN, schlag(40, 2.4, .3), .50)
G(DUN + .30, K('koerper_faellt_2', 0, 1.6, hi=1500, aus=.5), .30, -.2, .8); G(DUN + .34, K('stoff', 0, .8), .12, -.2, .8); G(DUN + .66, K('schaufel_holz_1', 0, 1.0, hi=3500, aus=.4), .17, .1, 1)   # Tasche und Schirm fallen
G(FA, K('aufzug_ruck_3', 0, 2.0, hi=1400, aus=.8), .22, 0, .6)
for t in (T('N8', .4), T('N9')): G(t, K('aufzug_ding_1', 0, 2.4, aus=1), .085, .2, .8)
G(END - .85, K('aufzug_ding_2', 0, .75, aus=.3), .07, .2, .8)
# Schluss: er steht allein da; die beiden schlagen von innen gegen das Spiegelglas (Zeiten wie im Bild)
G(END, schlag(34, 3.4, .5), .66); G(END, K('schreck', 0, 1.8, hi=6000, aus=.7), .20, 0, .5); G(END, K('lichtschalter_4'), .16, 0, .6); G(END + .02, K('neonroehre', 0, 1.6, aus=.8), .10, 0, .5)
glas = K(None, hi=2600, aus=.15)
for ph, pan, s in ((0, .28, 1.0), (.27, -.28, 1.12)):
    for i in (0, 1):
        n = 0
        while True:
            u = (n + .22 - ph - i*.5)/1.55; n += 1
            if u < .25: continue
            if u > SCHW - END - .05: break
            nah = 1.35 if (2.15 < u < 3.10 and pan < 0) or (3.10 <= u < 4.05 and pan > 0) else .8
            G(END + u, glas*(.9 + .2*R.random()), .20*nah, pan, .8); G(END + u, K('faust_tuer_%d' % (1 + n % 3), 0, .5, hi=700, aus=.2, tempo=s), .30*nah, pan, .5)
G(END + 2.10, K('erschrecken_3', 0, 1.6, hi=1300, aus=.4), .16, -.2, 1.4); G(END + 3.05, K('erschrecken_2', 0, 1.6, hi=1100, aus=.4), .12, .2, 1.4)   # dumpf hinter dem Glas
G(SCHW, schlag(32, 2.6, .5), .60); G(SCHW, K('aufzug_ding_1', 0, 2.5, aus=1.5), .10, 0, 1.2)
# ---------------------------------------------------------------- Musik: nur Stuecke des Nutzers, dazu ein Herzschlag aus der Aufnahme
STUECK = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', horror='Horror_Music', jagd='Horror_Chase').items()}
def stueck(a, b, name, ab, db, ein=2., aus=2.):
    """Musik von a bis b ab Sekunde ab; Lautheit geglaettet und auf db (Mittel) gesetzt"""
    d = b - a; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d), '-i', STUECK[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, F4).reshape(-1, 2).copy()
    assert len(x) > (d - .1)*SR, (name, ab, d); x = filt(x, 40, 5500); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(401); f /= f.sum(); r = np.sqrt(np.convolve(np.pad(q, 200, mode='edge'), f, 'valid') + 1e-9)
    x *= np.interp(np.arange(len(x)), np.arange(k)*h, (r/np.median(r))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]
    i = int(a*SR); x = x[:N - i]; mus[i:i + len(x)] += x.astype(F4)
for q in [(T('N1', .9), E_('N2', .4), 'doppel', 255, -38, 3, 1.2), (E_('W2', -.6), T('SCHIRM'), 'doppel', 568, -36, 1.5, .8), (T('STARR'), T('N7'), 'unten', 14, -36, 1.5, 1.5), (T('N7', .2), AUF, 'steigt', 60, -33, 2.5, .06),
          (AUF, T('W5', -.2), 'horror', 30, -30, .05, 2.0), (T('W5', -.6), T('HAND', 1.2), 'steigt', 78, -34, 2, .2), (DUN + .5, END - .1, 'unten', 62, -37, 1.5, .1), (END, D, 'horror', 30, -29, .05, 1.6)]: stueck(*q)
def herz(a, b, g0, g1, s0, s1):
    t = a
    while t < b: q = (t - a)/(b - a); leg(mus, t, K('herzschlag', 0, .62, hi=900, aus=.2), g0 + (g1 - g0)*q); t += s0 + (s1 - s0)*q
herz(T('DREH', .2), AUF - .3, .07, .15, 1.0, .74); herz(T('LEER', .2), T('W5', -.3), .10, .13, .85, .8); herz(DUN + 1.2, FA, .10, .12, .9, .85)
# ---------------------------------------------------------------- Mischung
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
grund = mus*(.55 + .45*duck) + bett*(.6 + .4*duck); fx *= .52 + .48*duck; b1 = lambda x: filt(x.mean(1), 300, 4000); q1 = b1(st)
def senke(x, ziel, tief):   # je Satz so weit absenken, dass die Stimme ziel dB darueber liegt
    q2 = b1(x); gk = np.ones(N//480 + 1); tk = np.arange(len(gk))*.01
    for k, z, _ in SATZ:
        a, b = int(z['a']*SR), int(z['b']*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, g, g, 1]))
    x *= hoch(gk)[:, None]
senke(grund, 22, 14); senke(fx, 18, 10); bg = grund + fx; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 28)
m = np.tanh(m*1.25)/1.25; n0 = int(.03*SR); m[:n0] *= np.linspace(0, 1, n0)[:, None]; n4 = int(1.0*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m = m/max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT')
print('Stimme %.1f dB, Musik %.1f, Raum %.1f, Geraeusche %.1f, Spitze %.2f' % (nl(st), nl(mus), nl(bett), nl(fx), np.abs(m).max()))
s1, s2 = b1(st), b1(bg); A = [(k, nl(s1[int(z['a']*SR):int(z['b']*SR)]) - nl(s2[int(z['a']*SR):int(z['b']*SR)])) for k, z, _ in SATZ]; print('Abstand je Satz:', ' '.join(f'{k}:{d:.0f}' for k, d in A))
