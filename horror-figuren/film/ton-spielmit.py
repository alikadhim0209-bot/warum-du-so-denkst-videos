"""Ton fuer "Spiel mit": Stimmen im richtigen Raum, echte Geraeusche (ElevenLabs, klaenge/), Musik des Nutzers (klaenge-nutzer/). Nichts wird selbst erzeugt.
KLAENGE=<ordner> python3 ton-spielmit.py <build> -> roh.wav. Zeiten aus plan.json, Schritte aus szenen.json (Eintrag 'tritte', ein Klang je Fussaufsatz)."""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); F4 = np.float32
TR = next(x[1] for x in SZ if x[0] == 'tritte'); SZ = [x for x in SZ if x[0] != 'tritte']
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); ND = KD + '-nutzer'
a = lambda k, d=0: Z[k]['a'] + d; b = lambda k, d=0: Z[k]['b'] + d
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def raute(x, ein=.004, aus=.05):
    x = np.array(x, F4); p, q = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if p: x[:p] *= np.linspace(0, 1, p)
    if q: x[-q:] *= np.linspace(1, 0, q)
    return x
_k = {}
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    if name not in _k:
        x, s = sf.read(f'{KD}/{name}.ogg', dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[name] = x/np.abs(x).max()
    x = _k[name]
    if von is None: von = max(0, np.argmax(np.abs(x) > .25)/SR - .012); bis = None if bis is None else von + bis     # ab dem Anschlag
    x = x[int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi) if lo or hi else x, ein, aus)
def musik(name, von, d):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(von), '-t', str(d), '-i', f'{ND}/{name}', '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, F4).reshape(-1, 2).copy()
# Raum: Nachhalldauer, Helligkeit, Anteil
RAUM = {'strasse': (.5, 3000, .05), 'gasse': (1.1, 3200, .16), 'treppenhaus': (1.7, 3600, .22), 'halle': (2.2, 2800, .20), 'nah': (2.2, 2400, .07)}; _r = {}
def fahne(ort, s):
    if (ort, s) not in _r:
        d, hell, _ = RAUM[ort]; g = np.random.default_rng(len(_r) + 20); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 160, hell); h[:int(.010*SR)] = 0
        for q in range(4): h[int((.011 + .010*q + .004*s + g.random()*.006)*SR)] += 6*.7**q
        _r[ort, s] = (h/np.sqrt((h**2).sum())).astype(F4)
    return _r[ort, s]
def leg(ziel, t, x, g=1, pan=0, ort=None, nass=1):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414
    if ort: w = RAUM[ort][2]*nass; y = np.stack([oaconvolve(x, fahne(ort, s))*w for s in (0, 1)], 1); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    else: y = np.stack([x*l, x*r], 1)
    i = int(t*SR); y = y[max(0, -i):]; i = max(0, i); y = y[:max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
def huelle(pts): p = sorted(pts); k = np.interp(np.arange(0, N, 480)/SR, [q[0] for q in p], [q[1] for q in p]); return np.interp(np.arange(N), np.arange(len(k))*480, k).astype(F4)[:, None]
wo = lambda t: next((o for s, o in reversed(SZ) if s <= t + .01 and o), 'strasse')
dB = lambda x: 10**(x/20)
st = np.zeros((N, 2), F4); fx = np.zeros((N, 2), F4); bett = np.zeros((N, 2), F4); mus = np.zeros((N, 2), F4)
# ---------------------------------------------------------------- Stimmen
SPUR = {w: sf.read(f'{B}/spur_{w}.wav', dtype='float32')[0] for w in {z['wer'] for z in Z.values() if z.get('w')}}
PAN = {'frau': -.05, 'du': 0, 'mann': .22, 'kumpel': -.30, 'polizei': .30}
for k, z in Z.items():
    if not z.get('w'): continue
    x = raute(SPUR[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .008, .04); ort = wo((z['a'] + z['b'])/2)
    if ort == 'halle' and k in ('F11', 'F12', 'F14', 'D8'): ort = 'nah'                          # Fluestern dicht vor dir
    leg(st, z['a'] - .04, x, 1, PAN[z['wer']], None if z['wer'] == 'polizei' else ort, .6 if z['wer'] == 'du' else 1)
# ---------------------------------------------------------------- Schritte: genau ein Klang je Fussaufsatz
for i, (t, wer, laut, boden) in enumerate(TR):
    ort = wo(t); n = i % 4 + 1; g, pan, hi = .10, -.15, 5000
    if wer == 'mann': g, pan, hi = .16, .10, 3600
    if wer == 'kumpel': g, pan = .13, -.35
    if ort == 'gasse' and wer == 'mann': g = .15 + .13*(t - a('SCHRITTE'))/2.5
    if ort == 'treppenhaus': g, hi = .20, 1100                                                     # durch die Stahltuer
    if ort == 'gasse' and a('RENNEN') <= t <= a('TUER'): g = .24
    leg(fx, t, K(f"schritt_{'absatz' if wer == 'frau' else 'stein'}_{n}", None, .42, 70, hi, tempo=(1.0 if wer != 'mann' else .92) + .03*(i % 3)), g*laut**.5, pan, ort)
    if wer == 'frau' and ort in ('gasse', 'strasse') and t > a('GEHEN') - .1: leg(fx, t + .07, K(f'schritt_stein_{(i + 1) % 4 + 1}', None, .4, 70, 3000), g*.7, .1, ort)   # deine eigenen, neben ihr
# ---------------------------------------------------------------- Ereignisse
S = lambda t, n, g, pan=0, ort=None, nass=1, **k: leg(fx, t, K(n, **k), g, pan, ort, nass)
S(a('EINHAKEN', .18), 'stoff', .11, -.2, von=.2, bis=1.0); S(a('LATERNE', .95), 'stoff', .06, -.1, von=.6, bis=1.2)
S(a('SPIEGEL', .02), 'turm_ticken', .10, .2, von=0, bis=1.9, aus=.4); S(a('D2', -.2), 'stoff', .06, .2, von=1.2, bis=1.8); S(a('RUNTER', .12), 'stoff', .14, .1, von=.2, bis=.8)
S(a('RENNEN', .0), 'atem_mann', .11, 0, von=0, bis=2.7, aus=.3)
S(a('RENNEN', 1.85), 'stahltuer_2', .12, 0, 'gasse', von=0, bis=.8, aus=.4)
S(a('TUER', .40), 'klassentreffen_fluegeltuer_knallt', .55, 0, 'treppenhaus', 1.3, von=None, bis=2.4, aus=.9); S(a('TUER', .43), 'riegel_1', .30, .1, 'treppenhaus', von=None, bis=.8)
for d in (.35, 1.25, 2.9): S(a('TASTEN', d), 'kratzen_1', .030, .15, 'treppenhaus', von=d, bis=d + .5, hi=4000, ein=.08, aus=.2)
for d in (.7, 1.5): S(a('TASTEN', d), 'faust_tuer_1', .07, -.1, 'treppenhaus', von=None, bis=.35, hi=900)
S(a('TASTEN', .2), 'atem_mann', .09, 0, von=3.0, bis=5.6, ein=.2, aus=.5); S(a('D5', .3), 'stoff', .05, 0, 'treppenhaus', von=.2, bis=.9, hi=1600)
for d in (.55, 1.0, 1.45, 2.0): S(a('WAEHLEN', d), 'lichtschalter_2', .06, .1, von=None, bis=.12, lo=900)
S(a('WAEHLEN', 2.2), 'freiton_1', .06, .30, von=0, bis=min(4., a('P0') - a('WAEHLEN', 2.2) - .15), lo=350, hi=3200, aus=.05); S(a('P0', -.14), 'kassettentaste_1', .05, .3, von=None, bis=.12, lo=500)
S(a('SCHATTEN', .10), 'diele_knarrt', .10, -.45, 'treppenhaus', von=0, bis=1.0, hi=2600, aus=.3); S(a('SCHWARZ', -.95), 'sog_schnitt_1', .16, 0, von=max(0, 0), bis=.95, ein=.5, aus=.02)
S(a('SCHWARZ', .0), 'koerper_faellt_1', .55, 0, None, von=None, bis=.7, hi=700); S(a('SCHWARZ', .0), 'schlag_tief', .50, 0, None, von=None, bis=2.6, hi=400, aus=1.6)
S(a('LIDER', .1), 'atem_mann', .11, 0, von=6.0, bis=8.6, ein=.4, aus=.5); S(a('LIDER', .3), 'herzschlag', .16, 0, von=0, bis=4.0, hi=300, ein=.4, aus=1.4); S(a('LIDER', 1.7), 'wassertropfen_1', .05, .5, 'halle', 2, von=0, bis=1.2)
S(a('F11', -.35), 'stoff', .08, 0, von=.2, bis=1.1); S(a('AERMEL', .35), 'stoff', .12, .1, von=.3, bis=1.0); S(a('KNACK', .1), 'stoff', .05, .1, von=1.4, bis=2.0)
S(a('KNACK', 1.0), 'gurt_1', .40, .08, 'nah', von=0, bis=.45); S(a('KNACK', 1.0), 'lichtschalter_4', .34, .08, 'nah', von=None, bis=.14); S(a('KNACK', 1.42), 'klappe_zu_1', .035, .1, 'nah', von=None, bis=.12, lo=1800)
S(a('SCHLUESSEL', .30), 'schluesselbund_2', .16, .1, 'nah', von=None, bis=.9, aus=.4)
S(b('F14', .32), 'schlag_tief', .34, 0, None, von=None, bis=4.5, hi=500, aus=2.5)
# ---------------------------------------------------------------- Raumton nur an den Stellen, an denen er etwas erzaehlt, sehr leise
def flaeche(n, t0, t1, g, ein=.6, aus=.6, **k):
    x = K(n, **k); L = int((t1 - t0)*SR); u = int(.8*SR); y = np.zeros(L + len(x) + u, F4); i = 0; q = raute(x, .8, .8)
    while i < L: y[i:i + len(q)] += q; i += len(q) - u
    leg(bett, t0, raute(y[:L], ein, aus), g)
flaeche('wind', 0, a('TUER', .4), .012, .5, .1, hi=900); flaeche('wind', a('GASSE', -.1), a('TUER', .4), .016, .8, .1, hi=600)
flaeche('drone_dunkel', a('SCHRITTE'), a('TUER', .4), .045, .8, .1, hi=500); flaeche('spannung_steigt', a('SCHRITTE', .4), a('TUER', .42), .07, 1.2, .03, hi=2500)
flaeche('drone_dunkel', a('GITTER'), a('SCHWARZ'), .035, 1.5, .02, hi=400); flaeche('drone_dunkel', a('LIDER'), b('F14', .3), .028, 1.5, .03, hi=420)
# ---------------------------------------------------------------- Musik des Nutzers: leise unter den Bildern, Stille, wenn sie ruhig wird und wenn sie dir hilft
m = musik('The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe.mp3', 4, D); L = min(len(m), N); m = filt(m, 45, 5000); m /= np.sqrt((m**2).mean()) + 1e-9
mus[:L] += (m[:L]*.026).astype(F4)
mus *= huelle([(0, .30), (14, .42), (a('SPIEGEL'), .8), (a('F3'), .5), (a('GASSE'), .7), (a('SCHRITTE'), 1.1), (a('TUER', .38), 1.3), (a('TUER', .45), 0), (a('GITTER'), .1), (a('GITTER', 1.5), .9), (a('FREI'), .8), (a('RUHIG', .2), .55), (a('RUHIG', .6), 0), (a('F8'), 0), (a('SCHATTEN'), .5), (a('SCHWARZ', -.02), 1.6), (a('SCHWARZ', .02), 0), (a('KARTE'), 0), (a('LIDER'), .3), (a('F10'), .7), (a('KOMMT', 1.6), 1.0), (a('F11'), .35), (a('AERMEL'), .5), (a('F12'), .4), (a('KNACK'), .15), (a('SCHLUESSEL'), .5), (a('F13'), .5), (a('KOMMEN'), .9), (b('KOMMEN'), 1.5), (a('F14', -.1), .15), (b('F14', .3), .1), (b('F14', .5), .8), (D - .8, .7), (D - .02, 0)])
# ---------------------------------------------------------------- Pegel: Stimmen auf gleichen Stand, Musik und Raum weichen aus
def rms(x, m): return np.sqrt((x[m]**2).mean())
spr = np.zeros(N, bool)
for z in Z.values():
    if z.get('w'): spr[int(z['a']*SR):int(z['b']*SR)] = True
st *= .115/rms(st, spr); w = int(.25*SR); g = np.convolve(np.pad(spr[::480].astype(float), 30), np.ones(25)/25, 'same')[30:-30]; duck = np.interp(np.arange(N), np.arange(len(g))*480, 1 - .45*np.clip(g*1.6, 0, 1)).astype(F4)[:, None]
u = (bett + mus)*duck; roh = st + fx + u
v = 20*np.log10(rms(st, spr)); print('Stimmen', round(v, 1), 'Musik+Raum unter Stimmen', round(v - 20*np.log10(rms(u, spr)), 1), 'in Pausen', round(v - 20*np.log10(rms(u, ~spr)), 1), 'erste 15 s', round(v - 20*np.log10(rms(u[:15*SR], slice(None))), 1), 'Schritte', len(TR))
sf.write(B + '/roh.wav', np.clip(roh, -1.9, 1.9), SR, subtype='FLOAT')
