#!/usr/bin/env python3
# Ton zu "Er zaehlt die Fenster": python3 ton-fenster.py <build>  ->  <build>/roh.wav . Nur Aufnahmen aus klaenge/ und klaenge-nutzer/.
import sys, json, glob, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, oaconvolve, resample_poly
SR, F4 = 48000, np.float32; B = sys.argv[1]; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); DA = P['dauer']; N = int(DA*SR) + SR//2; R = np.random.default_rng(3)
KL = '/home/user/claude-ai/klaenge/'; NU = '/home/user/claude-ai/klaenge-nutzer/'; SCHRITTE = SZ[0][2]
a, b, w = (lambda k, d=0: Z[k]['a'] + d), (lambda k, d=0: Z[k]['b'] + d), (lambda k, i, d=0: Z[k]['w'][i]['a'] + d)
def filt(x, lo=None, hi=None): return sosfiltfilt(butter(2, [lo or 20, min(hi or 20000, 22000)], 'band', fs=SR, output='sos'), x).astype(F4)
def raute(x, ein=.005, aus=.05):
    x = x.copy(); n, m = min(len(x), int(ein*SR) + 1), min(len(x), int(aus*SR) + 1); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
_k = {}
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.08, tempo=1):   # Aufnahme laden, Ausschnitt auf Spitze 1 bringen
    if name not in _k:
        p = glob.glob(KL + name + '.ogg') or glob.glob(NU + name + '*.mp3'); x, r = sf.read(p[0], dtype='float32'); x = x.mean(1) if x.ndim > 1 else x; _k[name] = x if r == SR else resample_poly(x, 160, 147).astype(F4) if r == 44100 else resample_poly(x, SR, r).astype(F4)
    x = _k[name][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x).astype(F4)
    if lo or hi: x = filt(x, lo, hi)
    x = x/(np.abs(x).max() + 1e-6); return raute(x, ein, aus)
RAUM = {'hof': (1.2, 2400, .06), 'wohn': (.45, 4600, .10), 'nachbar': (.5, 4200, .10), 'flur': (1.3, 3600, .22), 'treppe': (2.2, 3400, .34), 'halle': (1.7, 3600, .26), 'klinik': (.8, 4200, .14)}; _r = {}
def fahne(o, s):
    if (o, s) not in _r:
        d, hell, _ = RAUM[o]; g = np.random.default_rng(len(_r) + 20); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 160, hell); h[:int(.009*SR)] = 0; _r[o, s] = (h/np.sqrt((h**2).sum())).astype(F4)
    return _r[o, s]
def leg(ziel, t, x, g=1, pan=0, o=None, nass=1):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414
    if o and nass: k = RAUM[o][2]*nass; y = np.stack([oaconvolve(x, fahne(o, s))*k for s in (0, 1)], 1); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    else: y = np.stack([x*l, x*r], 1)
    i = int(t*SR); c = max(0, -i); i = max(0, i); y = y[c:c + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
def ortvon(n):
    for q in ('wohn', 'nachbar', 'flur', 'treppe', 'halle', 'klinik'):
        if q in n: return q
    return 'treppe' if 'aufzug' in n or 'schacht' in n else 'hof'
wo = lambda t: ortvon(next((q[1] or 'hof' for q in reversed(SZ) if q[0] <= t + .01), 'hof'))
st, fx, mu = (np.zeros((N, 2), F4) for _ in range(3))
# ------------------------------------------------------------ Stimmen
SPUR = {}
def spur(n):
    if n not in SPUR: x, r = sf.read(f'{B}/spur_{n}.wav', dtype='float32'); assert r == SR; SPUR[n] = x
    return SPUR[n]
for k, z in Z.items():
    if not z.get('w') or not z.get('wer'): continue
    x = raute(spur(z['wer'])[int((z['a'] - .05)*SR):int((z['b'] + .10)*SR)], .008, .06); o = wo((z['a'] + z['b'])/2)
    if z['wer'] == 'erz': leg(st, z['a'] - .05, x, 1.0); continue
    if k == 'T0': x = filt(x, 90, 1500)*1.15 + filt(x, 1500, 4200)*.30; leg(st, z['a'] - .05, x, 1.1, .1, 'flur', 1.2); continue   # durch die Wohnungstuer
    if k == 'P2': x = filt(x, 350, 3300); leg(st, z['a'] - .05, x/np.abs(x).max()*.5, 1, .15, 'klinik', 1.2); continue   # Funkgeraet vor der Tuer
    leg(st, z['a'] - .05, x, 1.0, dict(mutter=-.08, nachbar=.12, polizist=.15).get(z['wer'], 0), o, 1)
h = st.mean(1)[::48]**2; fe = np.hanning(161); h = np.sqrt(np.convolve(h, fe/fe.sum(), 'same')); frei = 1 - np.clip(h/.05, 0, 1); frei = np.interp(np.arange(N), np.arange(len(frei))*48, frei).astype(F4)[:, None]   # 1 = niemand spricht
# ------------------------------------------------------------ Geraeusche
def G(t, x, g, pan=0, o=None, nass=1): leg(fx, t, x, g, pan, o or wo(max(0, t)), nass)
def schlag(d=1.8, hi=900, tempo=1): return K('schlag_tief', 0, d, hi=hi, ein=.001, aus=.5, tempo=tempo)
tick = lambda: K('floraphonic', .20, .38, aus=.08)
G(w('E0', 5), schlag(1.8), .22); G(w('E1', 0, -.2), K('wanduhr', 0, 6, aus=1), .045, -.4); G(w('E1', 13), K('riegel_1', aus=.3), .10, .3); G(w('E1', 18), K('schluessel_dreht', 0, .8, aus=.3), .05, .3)
G(w('E2', 9), K('stoff', 0, .7), .07); G(w('E2', 12, .1), schlag(2, 1400), .42); G(w('E2', 12, .22), K('tasse_1', 4.45, 5.1), .10, .1)
G(w('E3', 2), K('spannung_steigt', 2.2, 5.0, ein=1.2, aus=.5), .10); G(a('TASSE', .55), K('glas_zerbricht_1'), .55); G(a('TASSE', .56), K('tasse_1', 4.45, 5.2), .45); G(a('TASSE', .5), schlag(1.2), .2)
G(w('M0', 1, .15), K('lichtschalter_2'), .32, .2); G(b('M0', .02), K('vorhang_1', .2, 1.2), .20, -.1)
for t in SZ[0][3]: G(t, tick(), .20, .05, "hof", 2); G(t, schlag(.5, 500, 1.4), .13)
G(w('E5', 5, .05), K('lichtschalter_4'), .35); G(w('E5', 5, .05), schlag(2.2), .36)
for i in range(16): t = w('E5', 11) + i; (t < a('T0') - .2) and not (b('NOTRUF') < t < a('E6')) and G(t, K('turm_ticken', 0, .5, aus=.2), .055 + .003*i, 0, 'wohn', .5)
G(a('NOTRUF', .1), K('handy_vibriert', 0, .25), .08); G(a('NOTRUF', .55), K('freiton_1', .2, 1.3, lo=300, hi=3300), .10); G(a('NOTRUF', 1.9), K('freiton_1', .2, .45, lo=300, hi=3300, tempo=1.6), .05)
G(w('E6', 6, .15), K('fluegeltuer_knallt', .3, 3) if glob.glob(KL + 'fluegeltuer_knallt.ogg') else K('klassentreffen_fluegeltuer_knallt', .3, 3, hi=1600), .42, 0, 'treppe', 1.5); G(w('E6', 10), schlag(1.5, 600), .22)
for i, t in enumerate(np.linspace(a('WARTEN', .1), b('WARTEN', -.25), 5)): G(t, K(f'schritt_stein_{i % 4 + 1}', hi=1500), .10 + .07*i, .3, 'flur', 1.6)
G(a('KLOPF', .45), K('klopfen', 0, .3), .60, .1); G(a('KLOPF', 1.05), K('klopfen', .58, .95), .62, .1); G(a('KLOPF', 1.65), K('klopfen', 1.18, 1.58), .60, .1); G(a('KLOPF', 2.1), K('spannung_steigt', 1.5, 4.5, ein=1, aus=1), .05)
G(w('E7', 9, -.05), K('fenster_tuer_splittert', .08, 1.8, aus=.6), .55, .1); G(a('SPLITTER', .05), K('fenster_tuer_splittert', .08, 1.6, aus=.5), .85, .1); G(a('SPLITTER', .75), K('fenster_tuer_splittert', 3.5, 5, aus=.5), .75, .1); G(a('SPLITTER', .05), schlag(1.5), .4)
for i, d in enumerate((.35, 1.6, 2.7)): G(a('M3', d), K(f'faust_tuer_{i % 4 + 1}', 0, 1.1, aus=.4), .22, .3)
G(a('RAUS', .15), K('klassentreffen_fenster_auf', .9, 4, aus=1.2), .30); G(a('RAUS', .5), K('wind', 3, 7, ein=.7, aus=2), .20); G(a('RAUS', 1.1), K('stoff'), .1)
G(w('E8', 12), schlag(2.4, 500, .8), .34); G(a('SIMS', .75), K('fenster_tuer_splittert', 3.5, 5, hi=3000), .5, -.5); G(a('SIMS', .78), K('tuer_knallt', .4, 1.4), .4, -.5)
G(w('E9', 2), K('wind', 9, 13, ein=.5, aus=1.5), .20); G(a('ECKE'), K('wind', 14, 17.5, ein=.6, aus=1.5), .12); G(b('ECKE', -.5), K('stoff'), .12); G(a('N0', -.35), K('schritt_holz_2'), .25)
G(a('UMRISS', .2), K('stoff', 0, .8), .06, .4); G(a('UMRISS', .5), K('spannung_steigt', 2, 5.8, ein=1, aus=.1), .18); G(a('UMRISS', 2.05), K('lichtschalter_2'), .45, .2); G(a('UMRISS', 2.07), schlag(1.6), .45)
G(a('RENNEN', -.1), K('tuer_knallt', .4, 1.4), .3); G(w('E10', 7), K('stahltuer_1', 0, 2.5, tempo=1.1, hi=4000), .16, -.2); G(w('E10', 12, .3), K('aufzugtuer_1', .6, 4), .30, .2); G(w('E10', 15), K('FREE_SCARY', 1.6, 5.5, ein=.3, aus=1), .10)
def summen(t0, t1, g, o='treppe'): x = K('aufzug_fahrt_1', 6, 6 + t1 - t0, lo=60, hi=700, ein=.25, aus=.25); leg(fx, t0, x, g, .45, o, .6)
summen(w('E11', 6), w('E12', 2, .1), .13); G(w('E12', 2, .1), K('aufzug_ruck_1', 0, 1.2, hi=2500), .22, .45); G(w('E12', 4), K('aufzug_ding_2', 0, 1.6, aus=.8), .14, .45); G(w('E12', 11, -.12), K('turm_schrei', .25, 1.9, hi=2600), .30, .5, 'treppe', 1.8); G(w('E12', 11, -.1), schlag(1.5), .2); summen(w('E12', 13, -.1), a('E13'), .13)
for i in range(9):
    t = w('E11', 0, .1) + i*.98
    if t < w('E12', 2): G(t, K('lichtschalter_4', hi=2500), .05, .45)
G(w('E13', 2), K('klinke_ruettelt', 0, 1.2, aus=.3), .38, -.1); G(w('E13', 4, -.1), K('klinke_ruettelt', 0, .9, aus=.3, tempo=1.1), .30, -.1); G(w('E13', 8), K('aufzug_ding_1', 0, 1.8, aus=1), .26, .2); G(a('AUFGEHT', -.35), K('aufzugtuer_1', .5, 3.6, aus=.6), .42, .2); G(a('AUFGEHT', .4), K('neonroehre', 0, 2.2, aus=.8), .05, .1)
G(w('E14', 2), schlag(1.8), .26); G(a('M9', -.4), K('herzschlag', 0, 3.4, hi=500, aus=.6), .30)
for i, t in enumerate((a('HORCH', .5), a('HORCH', 1.25), w('E15', 3, .35), w('E15', 8, .5), w('E15', 13, .75), a('HAND', .15), a('HAND', .85))): t < 155 and G(t, K(f'schritt_stein_{(i*3) % 4 + 1}', hi=2200 + 350*i), .15 + .045*i, .1*(-1)**i, 'treppe', 1.8)
G(a('HAND', .45), K('schreck', 0, 1.9), .14); G(w('E16', 2, -.05), K('sprechanlage_1', .05, .5), .15); G(w('E16', 2), K('stahltuer_2', 0, 2, tempo=1.15), .40); G(w('E16', 3), K('wind', 5, 8.5, ein=.3, aus=1.5), .20); G(w('E16', 5), K('erschrecken_1', 0, 1.2), .16); G(w('E16', 5, .1), K('stoff', 0, .9), .35)
G(w('E17', 6), K('reissverschluss_1', 0, .8), .12); _sp = b('E17', -3.2); _l = max(.3, w('E17', 14, -.12) - _sp); G(_sp, K('fenster_haarspray', .45, .45 + _l, aus=.12), .34); G(_sp + _l - .1, K('fenster_haarspray', .35 + _l, 2.15, aus=.2), .07); G(w('E17', 23), K('koerper_faellt_2', hi=2600), .30)
for i, t in enumerate((w('E17', 18), a('M10', -.2))): leg(fx, t, K('polizei_fern_1', 1 + 4*i, 6 + 4*i, ein=1, aus=1.5), .045 + .025*i, .4, 'hof', 1)
G(a('TASER', .02), K('fenster_taser', .40, 1.4, aus=.6), .85, .15); G(a('TASER', .02), schlag(1.6), .4)
for i in range(9): G(a('TASER', .12 + i*.085), K('lichtschalter_2', lo=1500), .13, .15)
G(w('E18', 3, -.05), K('koerper_faellt_1'), .42); G(w('E18', 3), K('fenster_schnee_schritte', 9.6, 10), .25); leg(fx, a('BLAU', -.6), K('polizei_fern_2', 2, 6, ein=.8, aus=2), .06, -.3, 'hof', 1)
leg(fx, a('E19', -.2), K('klinikflur_1', 2, 9.5, ein=1, aus=2), .06, 0, 'klinik'); G(a('P2', -.35), K('funk_1'), .16, .2); G(b('P2', .05), K('funk_4'), .14, .2); G(w('P2', 10, .3), schlag(2.2), .30)
for i, t in enumerate((w('E20', 1), w('E20', 2, .2), w('E20', 3, .2))): G(t, K('hausschuhe_1', 0, .5), .10, 0, 'klinik')
G(w('E20', 8), schlag(2), .22)
# Schritte aus dem Bild: [Zeit, Boden, Seite, Naehe]
VA = {'schnee': [(4.35, 5.6), (5.75, 6.55), (6.55, 7.3), (7.75, 8.45), (8.55, 9.4)], 'stein': 4, 'holz': 4, 'metall': 4}; li = 0
for t, bo, pan, nah in SCHRITTE:
    if t > a('E20', -.3): continue   # dort Hausschuhe
    if a('E15') < t < b('HAND', .3): pan, nah = pan + .1, nah + .35   # er allein auf der Treppe, gut hoerbar
    li += 1; o = wo(t)
    x = K('fenster_schnee_schritte', *VA['schnee'][li*2 % 5], aus=.15, tempo=1 + R.normal(0, .04)) if bo == 'schnee' else K(f'schritt_{"holz" if bo == "holz" else "stein"}_{li*3 % 4 + 1}', hi=2200 + 5000*nah, tempo=1 + R.normal(0, .05))
    G(t, x, .06 + .20*nah, pan, o, 1.4 - .5*nah)
# ------------------------------------------------------------ Wind draussen, sehr leise und nur in den Aussenbildern am Sims und am Schluss
for i, q in enumerate(SZ):
    e = SZ[i + 1][0] if i + 1 < len(SZ) else P['ende']
    if (q[1] or '').startswith('hof') and a('RAUS') < q[0] < a('E19'): leg(fx, q[0], K('wind', (i*2.3) % 14, (i*2.3) % 14 + e - q[0] + .2, lo=90, hi=700, ein=.12, aus=.2), .055, 0)
# ------------------------------------------------------------ Musik des Nutzers: unter den Stimmen deutlich leiser
def musik(name, t0, t1, von, g, ein=1, aus=1.2):
    x = K(name, von, von + t1 - t0, ein=ein, aus=aus); x /= np.sqrt((x**2).mean()) + 1e-6; leg(mu, t0, x*.1, g)
musik('Suspense_Sound', a('E4'), a('T0'), 14, .30, 3, .6); musik('Suspense_Sound', w('E7', 8), a('N0'), 50, .42, 1, 1.5); musik('The_Sound_From', a('M6'), b('UMRISS', -.7), 20, .25, 2, .3)
musik('Horror_Chase', a('M7', -.1), w('E14', 2), 22.5, .50, .1, .8); musik('The_Sound_From', a('E15'), a('E16'), 44, .36, 2, .2); musik('Horror_Chase', w('E16', 2), a('TASER'), 64, .48, .1, .05); musik('Doppelg', w('E20', 0), P['ende'] + .1, 46, .34, 2.5, .3)
mu *= .30 + .52*frei
# je Satz nachregeln: Musik mindestens 18 dB unter der Stimme dieses Satzes, weiche Uebergaenge
_r = lambda x: np.sqrt((x**2).mean()) + 1e-9; mk = np.ones(len(mu), F4)
for z in Z.values():
    i, j = int(z['a']*SR), min(int(z['b']*SR), len(mu)); s_ = st[i:j]; m_ = s_.max(1) > .02
    if m_.any(): i0 = max(0, i - int(.25*SR)); mk[i0:j + int(.15*SR)] = np.minimum(mk[i0:j + int(.15*SR)], min(1, _r(s_[m_])*10**(-20.8/20)/_r(mu[i:j])))
_n = int(.3*SR); _c = np.cumsum(np.concatenate([np.full(_n, mk[0]), mk, np.full(_n, mk[-1])])); mk = ((_c[_n:] - _c[:-_n])/_n)[_n//2:_n//2 + len(mu)]; mu *= mk[:, None].astype(F4)
y = st + fx*(.62 + .38*frei) + mu; y[int((P['ende'] + .15)*SR):] *= 0; i = int((P['ende'] + .15)*SR); n = int(.12*SR); y[i - n:i] *= np.linspace(1, 0, n)[:, None]; leg(y, P['ende'] + .15, schlag(2.6, 700), .30)
y = y[:int(DA*SR)]; m = np.abs(y).max(); sf.write(B + '/roh.wav', y/max(1, m/.98), SR); eff = lambda q: 20*np.log10(np.sqrt((q[st[:len(q)].max(1) > .02]**2).mean()) + 1e-9); print('Spitze', round(float(m), 2), 'Stimme', round(eff(st[:len(y)]), 1), 'Musik', round(eff(mu[:len(y)]), 1), 'Geraeusche', round(eff(fx[:len(y)]), 1))
