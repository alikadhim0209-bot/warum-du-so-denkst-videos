"""Ton fuer "Sechs Minuten": Stimmen, echte Geraeusche (ElevenLabs, klaenge/) und Musik des Nutzers (klaenge-nutzer/). Nichts wird selbst erzeugt.  KLAENGE=<ordner[:ordner2]> python3 ton-nadel.py <build> -> roh.wav
Zeiten kommen aus plan.json (Saetze) und szenen.json (Schnitte, Schritte, Gitter, Handyfall). Regen nur in den ersten Sekunden und kurz beim Handyfall."""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = {k: z for k, z in P['zeilen'].items() if z.get('w')}; S = json.load(open(B + '/szenen.json')); C = S['C']; N = int(P['dauer']*SR); F4 = np.float32; R = np.random.default_rng(5)
_W = json.loads(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/../web/zeit-nadel.js').read().split('WORT = ')[1].rstrip().rstrip(';'))   # feste Wortanfaenge wie im Bild
for _k, _z in Z.items():
    for _w, _a in zip(_z['w'], _W[_k]): _w['a'] = _a
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge').split(':'); ND = os.environ.get('NUTZER', KD[0] + '-nutzer')
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def raute(x, ein=.004, aus=.05):
    x = np.array(x, F4); a, b = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2)
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
_k = {}
def K(n, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1):
    if n not in _k:
        x, s = sf.read(next(f'{d}/{n}.ogg' for d in KD if os.path.exists(f'{d}/{n}.ogg')), dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if s != SR: x = np.interp(np.arange(0, len(x), s/SR), np.arange(len(x)), x)
        _k[n] = x/np.abs(x).max()
    x = _k[n][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x), tempo), np.arange(len(x)), x)
    return raute(filt(x, lo, hi), ein, aus)
def nachhall(d, hell, s):   # kurze Gasse: ein paar Rueckwuerfe und eine duenne Fahne
    g = np.random.default_rng(20 + s); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 200, hell); h[:int(.012*SR)] = 0
    for q in range(4): h[int((.016 + .013*q + .004*s + g.random()*.006)*SR)] += 6*.65**q
    return (h/np.sqrt((h**2).sum())).astype(F4)
H = [nachhall(.9, 3600, s) for s in (0, 1)]
def leg(ziel, t, x, g=1, pan=0, nass=.14):
    l, r = np.sqrt((1 - pan)/2)*1.414, np.sqrt((1 + pan)/2)*1.414; y = np.stack([oaconvolve(x, h)*nass for h in H], 1) if nass else np.zeros((len(x), 2)); y[:len(x), 0] += x*l; y[:len(x), 1] += x*r
    i = int(t*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += (y*g).astype(F4)
hoch = lambda pts: np.interp(np.arange(N)/SR, [p[0] for p in pts], [p[1] for p in pts]).astype(F4)[:, None]
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
st, fx, bett, mus = (np.zeros((N, 2), F4) for _ in range(4)); A = lambda k: Z[k]['a']; E = lambda k: Z[k]['b']; W = lambda k, i: Z[k]['w'][i]['a']
# ---------------------------------------------------------------- Stimmen: Erzaehler trocken, Notruf aus dem Handy, die anderen in der Gasse
SP = {w: sf.read(f'{B}/spur_{w}.wav', dtype='float32')[0] for w in {z['wer'] for z in Z.values()}}
for k, z in Z.items():
    x = raute(SP[z['wer']][int((z['a'] - .04)*SR):int((z['b'] + .08)*SR)], .008, .04); p, n, g = 0, .0, 1.
    if z['wer'] == 'notruf': r0 = np.sqrt((x**2).mean()); x = np.tanh(filt(x, 380, 3300, 3)*2.2)/2.2; x *= r0/np.sqrt((x**2).mean() + 1e-12); p, n, g = -.14, .03, .92
    if k == 'N2': x = filt(x, 500, 2700); p, n, g = .10, .16, 1.0      # Handy liegt in der Pfuetze
    if z['wer'] == 'frau': p, n = .04, .10
    if z['wer'] == 'sanitaeter': p, n = .06, .08
    leg(st, z['a'] - .04, x, g, p, n)
# ---------------------------------------------------------------- Geraeusche
G = lambda t, x, g, pan=0, nass=.14: leg(fx, t, x, g, pan, nass)
def schritt(n, i):   # ein einzelner Auftritt aus der Aufnahme
    x = K(n); e = np.convolve(np.abs(x), np.ones(480)/480, 'same'); a = max(0, int(np.argmax(e > e.max()*.45)) - 500); return raute(x[a:a + int(.26*SR)], .003, .09)
for i, (t, _) in enumerate(S['tritte']['frau']):
    if t < C['ruf'] or C['geht'] <= t < C['uhr'] or C['beide'] <= t < C['blau'] or C['kommt'] <= t: G(t, schritt('schritt_absatz_%d' % (i % 4 + 1), i), .085*(.85 + .3*R.random()), -.05)
for i, (t, _) in enumerate(S['tritte']['mann']):   # seine Schritte: leiser am Anfang, deutlich sobald der Erzaehler sie nennt
    g = .03 if t < C['geht'] else .045 if t < C['uhr'] else .07 if t < C['hinten'] else .13 if t < C['fall'] else .15; G(t, schritt('schritt_stein_%d' % (i % 4 + 1), i), g*(.88 + .24*R.random()), .28, .30)
G(.30, K('stoff', 0, .7, aus=.3), .13, .3); G(C['rempel'] + .22, K('stoff', 1.2, 1.7, aus=.25), .16, .2); G(C['nah'] + .22, K('stoff', 2.0, 2.6, aus=.3), .10)
for i, t in enumerate(S['tasten']): G(t, K('lichtschalter_%d' % (2 if i % 2 else 4), 0, .06, lo=900, hi=6000, aus=.03), .05, 0, .02)
G(S['tasten'][3] + .16, K('freiton_1', .25, .95, lo=300, hi=3400, aus=.1), .05, -.1, .03)
G(S['LANDE'] - .16, K('nadel_handy_pfuetze', 0, 1.2, aus=.5), .30, .1)
G(C['beide'] - .30, K('stoff', .4, 1.0, aus=.3), .08); G(C['beide'] - .22, K('wassertropfen_1', 0, .5, aus=.3), .05)
gi = K('nadel_gitter'); e = np.convolve(np.abs(gi), np.ones(960)/960, 'same'); kn = int(np.argmax(e))/SR; G(S['gitter'][1] - kn, K('nadel_gitter', max(0, kn - 1.9), kn + 1.0, ein=.15, aus=.5), .30, .12)
G(A('F3') - .30, K('klinke_ruettelt', 0, 1.0, aus=.3), .14, .1); G(A('F3') + .75, K('klinke_ruettelt', .2, 1.2, aus=.3), .10, .1)
G(S['aus'], K('lichtschalter_2'), .13, .15); G(S['aus'], K('stromausfall_1', 0, 1.1, lo=60, hi=2200, aus=.8), .045, .15)
def martin(a, b, g0, g1, hi):   # Sirene aus der Ferne, kommt naeher, bricht ab
    x = K('polizei_fern_2', 2, 2 + b - a, lo=250, hi=hi, ein=.5, aus=.25); G(a, x*np.linspace(g0, g1, len(x)), 1, .35, .35)
martin(C['dunkel'] + .75, C['sani'] - .5, .015, .09, 2400); G(C['sani'] - .20, K('autotuer_1'), .10, .2)
G(A('S0') + .5, K('stoff', 1.6, 2.2, aus=.3), .05, .1)
for t, g in ((C['wankt'] + .3, .035), (E('E4') + .15, .06), (A('E6') - .5, .05), (E('F4') + .02, .04)): G(t, K('atem_frau', .0, .95, lo=200, aus=.3), g, 0, .06)
def herz(a, b, g0, g1, s0, s1):
    t = a
    while t < b: q = (t - a)/(b - a); leg(mus, t, K('herzschlag', 0, .62, hi=700, aus=.2), g0 + (g1 - g0)*q, 0, 0); t += s0 + (s1 - s0)*q
herz(W('E1', 6), C['wahl'], .10, .16, .95, .72); herz(C['uhr'], C['fall'], .10, .15, .85, .72); herz(C['starr'], C['ende'], .09, .15, .85, .58); herz(E('F3'), S['aus'], .09, .13, .75, .6)
G(W('E5', 8) + .05, K('schlag_tief', 0, 1.8, hi=400, aus=1.), .10); G(C['vier'] + .06, K('schlag_tief', 0, 2.4, hi=900, aus=1.4), .22)
G(C['beid'] - 2.35, K('spannung_steigt', 2.0, 4.35, aus=.03), .13); G(C['beid'], K('schlag_tief', 0, 2.2, aus=1.2), .28); G(C['ende'] + .06, K('schlag_tief', 0, 2.5, hi=1200, aus=1.6), .13)
# ---------------------------------------------------------------- Regen: nur kurz
r = K('regen_fenster', 0, 9, lo=350, hi=7000, ein=.02, aus=1.5); b = np.stack([r, np.roll(r, 4000)], 1); bett[:len(b)] += b*.030; bett *= hoch([[0, 1], [2.2, 1], [6.5, 0], [N/SR, 0]])
r = K('regen_fenster', 10, 15, lo=350, hi=7000, ein=.4, aus=1.6); b = np.stack([r, np.roll(r, 3000)], 1); i = int((C['fall'] - .1)*SR); bett[i:i + len(b)] += b*.030
x = K('gemurmel_zwei_1', 0, 7.5, hi=1800, ein=.2, aus=2.5); bett[:len(x)] += np.stack([x, x*.7], 1)*.020
# ---------------------------------------------------------------- Musik des Nutzers
ST = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', jagd='Horror_Chase').items()}
def stueck(a, b, n, ab, db, ein=2., aus=1.):
    d = b - a; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d + .1), '-i', ST[n], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, F4).reshape(-1, 2)[:int(d*SR)].copy()
    x = filt(x, 40, 5000); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(301); f /= f.sum(); r = np.sqrt(np.convolve(np.pad(q, 150, mode='edge'), f, 'valid') + 1e-9); x *= np.interp(np.arange(len(x)), np.arange(k)*h, (r/np.median(r))**-.6)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean())
    x *= np.minimum(1, np.arange(len(x))/(ein*SR))[:, None]**1.4; x *= np.minimum(1, np.arange(len(x))[::-1]/(aus*SR))[:, None]; i = int(a*SR); x = x[:N - i]; mus[i:i + len(x)] += x.astype(F4)
for q in [(C['weg'], C['wahl'] + .3, 'unten', 14, -42, 2.5, .6), (C['dreht'], C['fall'], 'doppel', 255, -37, 3, .15), (C['beide'], S['gitter'][1], 'steigt', 40, -36, 2, .08), (C['ohr'], S['aus'], 'steigt', 78, -39, .8, .05), (C['blau'], C['vier'] + .05, 'doppel', 382, -39, 1.5, .06), (C['starr'], C['ende'], 'steigt', 100, -34, 1.5, .06)]: stueck(*q)
# ---------------------------------------------------------------- Mischung: unter jedem Satz so weit absenken, dass die Stimme klar darueber liegt
b1 = lambda x: filt(x.mean(1), 300, 4000); q1 = b1(st); tk = np.arange(N//480 + 1)*.01
def senke(x, ziel, tief):
    q2 = b1(x); gk = np.ones(len(tk))
    for k, z in Z.items():
        a, b = int(z['a']*SR), int(z['b']*SR); f = nl(q1[a:b]) - nl(q2[a:b]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .25, z['a'] - .02, z['b'], z['b'] + .35], [1, g, g, 1]))
    x *= np.interp(np.arange(N)/SR, tk, gk).astype(F4)[:, None]
grund = mus*.8 + bett; senke(grund, 23, 16); senke(fx, 18, 12); bg = grund + fx; m = st*.95 + bg
for c in (0, 1): m[:, c] = filt(m[:, c], 30)
m = np.tanh(m*1.2)/1.2; n4 = int(.7*SR); m[-n4:] *= np.linspace(1, 0, n4)[:, None]; m /= max(1, np.abs(m).max()); sf.write(B + '/roh.wav', m.astype(F4), SR, subtype='FLOAT')
print('Stimme %.1f dB, Musik %.1f, Regen %.1f, Geraeusche %.1f' % (nl(st), nl(mus), nl(bett), nl(fx))); s2 = b1(bg); s1 = b1(st)
print('Abstand Stimme zu Rest:', ' '.join('%s %.0f' % (k, nl(s1[int(z['a']*SR):int(z['b']*SR)]) - nl(s2[int(z['a']*SR):int(z['b']*SR)])) for k, z in Z.items()))
ST_ = nl(st[np.abs(st).max(1) > .01]); g = sorted([(z['a'], z['b']) for z in Z.values()]); print('Pausen (Pegel unter Stimme, lauteste 0,4 s):', ' '.join('%.1f:%.0f' % (a, ST_ - max(nl(bg[int(t*SR):int((t + .4)*SR)]) for t in np.arange(a, max(a + .01, b - .4), .1))) for (_, a), (b, _) in zip(g, g[1:] + [(N/SR - .5, 0)]) if b - a > .45))
