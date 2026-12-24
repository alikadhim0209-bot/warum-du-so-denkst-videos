"""Ton fuer "Der letzte Schaffner": Stimmen, echte Aufnahmen (ElevenLabs-Sammlung) als Geraeusche, selbst erzeugte Musik.  python3 ton-schaffner.py <build> -> roh.wav"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(13)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']; schwarz = next(t for t, o in SZ if o == 'schwarz')
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x
def glatt(x, ms): n = int(ms*SR/1000); k = np.hanning(n); return fftconvolve(np.pad(x, (n, n), 'edge'), k/k.sum(), 'same')[n:-n]
def kurve(p): p = np.array(p, float); return np.interp(T, p[:, 0], p[:, 1])
zeit = lambda d: np.arange(int(d*SR))/SR
rausch = lambda d: R.standard_normal(int(d*SR))
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def leg(t, x, g=1, pan=0, ziel=None):
    ziel = fx if ziel is None else ziel; i = max(0, int(t*SR)); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414
    ziel[i:i+len(x)] += x*g
def hall(x, d=.7, hell=4500, g=.25): h = filt(rausch(d)*np.exp(-zeit(d)*6.9/d), 180, hell); h /= np.sqrt((h**2).sum()); return x + g*fftconvolve(x, h)[:len(x)]
# ---- echte Aufnahmen: klang/<name>.wav im Bauordner (klaenge/KATALOG.json + holen.py; nicht im Repo)
_K = {}
def K(n):
    if n not in _K: _K[n] = sf.read(f'{B}/klang/{n}.wav')[0]
    return _K[n]
def st_(n, von=0, d=9, ein=.006, aus=.08):   # Stueck einer Aufnahme mit weichen Raendern
    x = K(n)[int(von*SR):int((von + d)*SR)].copy(); p, q = min(len(x)//2, int(ein*SR)), min(len(x)//2, int(aus*SR)); x[:p] *= np.linspace(0, 1, p)[:, None]; x[len(x)-q:] *= np.linspace(1, 0, q)[:, None]; return x
def misch(*L): y = np.zeros((max(int(o*SR) + len(x) for o, x in L), 2)); [y.__setitem__(slice(int(o*SR), int(o*SR) + len(x)), y[int(o*SR):int(o*SR) + len(x)] + x) for o, x in L]; return y
def tempo(x, k): i = np.arange(0, len(x) - 1, k); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
hall2 = lambda x, d=.5, hell=3500, g=.18: np.stack([hall(np.pad(x[:, c], (0, int(d*SR))), d, hell, g) for c in (0, 1)], 1)
def einzel(n, ab=.09, d=.34):   # Einzelschritte aus einer Aufnahme schneiden
    h = np.abs(K(n)).max(1); L, i = [], 0
    while i < len(h) - int(d*SR):
        if h[i] > ab: L.append(st_(n, max(0, i/SR - .006), d, .003, .12)); L[-1] *= .5/np.abs(L[-1]).max(); i += int(.45*SR)
        else: i += 24
    return L
SCHR = einzel('schritte_holz')
lang = lambda x, d: np.pad(x, (0, int(d*SR)))
def ton(f, d, k=9): t = zeit(d); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t))*np.exp(-t*k)
_sl = [0]
def schlag(f=46, d=1.6, hart=.5): x = tempo(K('schlag_tief'), f/44*(1 + .03*np.sin(_sl[0]*2.1))); _sl[0] += 1; n = min(len(x), int((d + .9)*SR)); x = x[:n]*np.minimum(1, (n - np.arange(n))/(.8*SR))[:, None]; return (x if hart > .45 else np.stack([filt(x[:, c], None, 260 + 1600*hart) for c in (0, 1)], 1)*1.15)*1.25
klack = lambda f=900, d=.05: filt(rausch(d)*np.exp(-zeit(d)*90), f, 6000)
_st = [0]
def stoff(d=.3): _st[0] = (_st[0] + .83) % (2.7 - d); x = st_('stoff', .1 + _st[0], d, d*.35, d*.5); return np.stack([filt(x[:, c], 180, 6500) for c in (0, 1)], 1)*.8
def atem(d, wer='mann', von=None): von = {'mann': .3, 'frau': .0}[wer] if von is None else von; return st_('atem_' + wer, von, d, d*.4, d*.45)*.9
def streich(fs, d, auf=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/auf, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)
# ---- Stimmen
tele = lambda x: np.tanh(filt(x, 420, 3100, 4)*3.4)*.42
st = np.zeros((N, 2)); PAN = dict(nele=-.08, fremder=.12, schaffner=.10, papa=-.12)
for n in ('nele', 'fremder', 'schaffner', 'papa'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    if n == 'papa':
        y = tele(x); i0, i1 = int(w('P3', 8)*SR), int(e('P3')*SR); r = R.random(N//2400 + 1)   # Empfang bricht am Ende ein
        aus = np.repeat(np.where(r > .30, 1, .35), 2400)[:N]; m = np.zeros(N); m[int(w('P3', 4)*SR):i0] = 1; y *= 1 - m*(1 - aus)
    else: y = hall(x, .32, 4200, .10)
    if n == 'schaffner':   # letzter Auftritt: naeher, mit dunklem Nachklang
        i = int(a('S8', -.2)*SR); z = hall(x, 2.2, 2200, .55); tief_ = filt(x, None, 420)*.55; y[i:] = (z + tief_)[i:]
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
# ---- Zug: Rollen, Schienenstoesse, Wind; Tuer offen und Tunnel machen ihn lauter
offen = kurve([[0, 0], [a('AUF', .3), 0], [a('AUF', .8), 1], [a('ZU', .1), 1], [a('ZU', .55), 0], [a('AUF2', .1), 0], [a('AUF2', 1.3), 1], [schwarz, 1], [schwarz + .02, 0], [D, 0]])
tun = kurve([[0, 0], [a('TOT', .15), 0], [a('TOT', .6), 1], [a('KNIPS2', -.2), 1], [a('KNIPS2'), .35], [schwarz, .5], [schwarz + .02, 0], [D, 0]])
da = kurve([[0, 1], [schwarz, 1], [schwarz + .03, 0], [D, 0]])
def bett(name, s, von, bis):   # lange Aufnahme ohne hoerbare Schleife: versetzte Stuecke, 2 s ueberblendet
    x = K(name)[int(von*SR):int(bis*SR)]; q = np.random.default_rng(s); y = np.zeros((N + 20*SR, 2)); p = 0; L_ = min(len(x), int((9 + s)*SR)); u = 2*SR; h = np.ones(L_); h[:u] = np.sin(np.linspace(0, np.pi/2, u)); h[-u:] = np.cos(np.linspace(0, np.pi/2, u))
    while p < N: o = int(q.integers(0, len(x) - L_ + 1)); y[p:p+L_] += x[o:o+L_]*h[:, None]; p += L_ - u
    return y[:N]
zg = bett('zug_innen', 3, .5, 29.5); dumpf = np.stack([filt(zg[:, c], None, 900) for c in (0, 1)], 1)   # Tuer zu: gedaempft, Tuer offen: heller und lauter
r = dumpf*(.33 + .08*offen)[:, None] + zg*(.13 + .26*offen + .18*tun)[:, None]
r *= da[:, None]
# ---- Geraeusche
def knips(g=1., n=2):   # Lochzange (Aufnahme): zwei Klicks, wie die Hand drueckt
    y = np.zeros((int(.9*SR), 2))
    for o, x in ((.02, st_('lochzange', .04, .22)), (.21, st_('lochzange', .72, .40)))[:n]: i = int(o*SR); y[i:i+len(x)] += x
    return y*g*1.3
def tuer_zu_(): return misch((0, st_('schiebetuer', .55, .50, .04, .12)*1.5), (.44, st_('schiebetuer', 2.44, .8, .004)*.55), (.45, st_('tuer_zu', .33, .55, .004)*.9))
def tuer_auf_(): return st_('schiebetuer', 1.98, 1.55, .05, .5)*1.35   # Anschlag bei .52 s
def tuer_knarz(): return misch((0, st_('schiebetuer_knarrt', 1.05, 1.32, .08, .15)*1.7), (1.22, st_('schiebetuer_knarrt', 6.42, .85, .004)*1.1))
_sn = [0]
def schritt(g=1., hell=2600): _sn[0] += 1; x = SCHR[_sn[0]*3 % len(SCHR)]; return hall2(np.stack([filt(x[:, c], 60, hell) for c in (0, 1)], 1))*g
leg(0, schlag(48, 2.0, .5), .50); leg(0, streich([147, 156, 220], 3.2, .5, 1.6), .055, 0, mus); leg(.05, atem(.6), .14, .3)
for k, d, wer, von in (('F1', -.1, 'mann', 1.0), ('F3', -.25, 'mann', 5.6), ('N7', -.25, 'frau', .1), ('N11', -.2, 'frau', 1.7), ('S8', -.45, 'mann', 6.6)): leg(a(k, d), atem(.45, wer, von), .11)
g0 = w('F2', 3) - .1; leg(g0, stoff(.3), .20); leg(g0 + .12, schlag(52, .9, .3), .26); leg(w('N2', 5) + .1, stoff(.3), .22, -.2)
leg(a('F3', 1.6), st_('neonroehre', .2, .8, .02, .3), .10)   # Lampe surrt
leg(w('F3', 6) - .05, schlag(40, 2.0, .3), .30)
leg(a('KNIPS', .05), hall2(knips(), .9, 5000, .45), .62, .5); leg(a('KNIPS', .02), schlag(42, 1.7, .3), .32); leg(a('KNIPS'), streich([233, 247], 2.0, .02, 1.6), .050, 0, mus)
leg(a('AUF', .28), tuer_auf_(), .62, .45); leg(a('AUF', .72), schritt(), .20, .45); leg(a('AUF', 1.15), schritt(), .22, .35); leg(a('S0', .75), knips(.6), .34, .3)
leg(a('N4', -.3), stoff(.35), .12, -.2); leg(a('S0', 1.05), st_('papier', 0, .7, .02, .3), .55, -.25); leg(w('S1', 4) - .1, schlag(50, 1.0, .1), .12)
leg(a('S2', -.25), schlag(44, 1.8, .15), .26); leg(w('N6', 2) - .05, schlag(44, 1.4, .3), .28); leg(a('S4', -.45), schlag(40, 1.9, .15), .24)
leg(a('F6', -.3), stoff(.45), .30, .2); leg(a('F6', -.05), schlag(46, 1.4, .8), .42)
for o in (0, .22, .5, 1.3, 2.5, 3.5): leg(a('ZERREN') + o, stoff(.32), .30*(.6 + .5*R.random()), R.random()*.6)
leg(a('ZERREN'), st_('gerangel', .30, e('F7') - a('ZERREN'), .02, .4), .85, .3)   # Rempeln, Schuhe, Griffe im Tuerrahmen
leg(a('ZERREN'), schlag(42, 1.8, .9), .50); leg(w('F7', 8) - .06, schlag(40, 2.0, .7), .46); leg(a('F7'), streich([233, 247, 262, 349], e('F7') - a('F7') + .1, .5, .25, .012, 5200), .085, 0, mus)
leg(a('ZU', .10), tuer_zu_(), .62, .45); leg(a('ZU', .55), schlag(48, 1.1, .4), .26)
for k in range(5): leg(a('ZU', .85) + k*.40, schritt(1, 1500 - 220*k), .26*(1 - .17*k), .5 + .08*k)   # Schritte entfernen sich
leg(a('N8', -.35), atem(1.3, 'frau', 0), .20)
for o in (-.05, .08, .20): leg(a('ANRUF') + o, ton(1180, .07, 40), .05, -.2)
t = zeit(.62); frei = tele(np.sin(2*np.pi*425*t)*np.minimum(1, np.minimum(t*200, (.62 - t)*200))*.4); leg(a('ANRUF', .55), frei, .16, -.2); leg(a('ANRUF', 1.62), frei[:int(.40*SR)], .22, -.2); leg(a('P0', -.08), klack(1200), .12, -.2)
nx = filt(R.standard_normal(N), 900, 3000)*kurve([[0, 0], [a('P0', -.1), 0], [a('P0', -.05), 1], [a('P2'), 1], [e('P3', -.8), 3.5], [a('TOT'), 5], [a('TOT', .02), 0], [D, 0]])*.0016; fx += nx[:, None]   # Leitungsrauschen
leg(w('P2', 8) - .05, schlag(38, 2.4, .2), .42); leg(w('P2', 8), streich([110, 117, 165], 3.2, .8, 1.4, .004, 2200), .085, 0, mus)
leg(a('ZETTEL', .92), st_('papier', 1.75, 1.5, .02, .3), .75); leg(a('ZETTEL', .95), schlag(40, 2.4, .4), .46); leg(a('ZETTEL', .95), streich([311, 330, 466], 3.4, .02, 2.4, .006, 4600), .075, 0, mus)
leg(w('P3', 8) - 4.3, st_('spannung_steigt', 0, 4.4, .3, .1), .34); leg(w('P3', 8) - .05, K('schreck'), .75); leg(w('P3', 8) - .05, schlag(34, 2.6, .8), .50); leg(w('P3', 8) - .05, streich([622, 659, 698, 932], 1.0, .008, .6, .012, 7000), .14, 0, mus)
for o in (.0, .0): pass
tb = zeit(.18); piep = tele(np.sin(2*np.pi*425*tb)*np.minimum(1, np.minimum(tb*200, (.18 - tb)*200))*.4)
for k in range(3): leg(a('TOT', .06) + k*.36, piep, .26, -.2)   # Leitung tot
leg(a('TOT', .15) - 1.2, st_('tunnel', 2.05, 5.8, 1.0, 2.5), .75)   # Tunnel: Druckstoss, dann hohles Droehnen
leg(a('TOT', .3), st_('atem_frau', 3.0, .9, .1, .3), .16, -.2); leg(a('TOT', .3), st_('neonroehre', 4.0, .8, .02, .3), .13)
leg(a('KNIPS2', .05), hall2(knips(1.1), 1.9, 5200, .6), .72, .45); leg(a('KNIPS2', .02), schlag(36, 2.6, .3), .55)
leg(a('AUF2', .05), tuer_knarz(), .72, .4); [leg(a('AUF2') + o, schritt(1.1, 1900), .34, .4 - .1*k) for k, o in enumerate((1.12, 1.58, 1.98))]; leg(a('AUF2', -.3), streich([98, 104, 147, 156], a('S8') - a('AUF2') + 1.0, 1.4, .8, .004, 2000), .13, 0, mus)
leg(a('S8', -.3), schlag(36, 2.4, .2), .40); leg(w('S8', 1) - .3, atem(.6, 'frau', 1.7), .22, -.3); tq = w('S8', 3) - .15; dq = schwarz - tq
leg(tq, streich([466, 494, 523, 554, 988, 1047], dq, dq*.8, .01, .012, 7000), .21, 0, mus); leg(schwarz - 4.3, st_('spannung_steigt', 0, 4.36, .3, .04), .60); leg(schwarz - .16, knips(1.3), .75); leg(schwarz, hall2(K('schreck'), 1.8, 2400, .4), .70); leg(schwarz, schlag(34, 3.0, .6), .75)
for o, f in ((.85, 392), (1.35, 330), (1.85, 262)): leg(schwarz + o, hall(lang(ton(f, 1.6, 2.4), .4), 1.8, 4200, .5), .060)   # Bahnhofsgong, verstimmt
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v
    while t < b - .2: q = (t - v)/(b - v); leg(t, st_('herzschlag', (0, 2.76, 5.6)[int(t*7) % 3], .62, .004, .2), .95*(g0 + (g1 - g0)*q)); t += s0 + (s1 - s0)*q
herz(w('N5', 0) - .6, a('S5'), .95, .72, .16, .34); herz(w('P2', 6), a('TOT', .1), .92, .62, .20, .44); herz(a('KNIPS2', .5), schwarz - .3, .74, .48, .34, .56)
# ---- Musikbett: tiefer Klang + verstimmte Spieluhr ("Schaffner-Melodie"), Puls in den Druckstellen
stk = kurve([[0, .8], [a('F1'), .7], [a('F2'), .8], [a('N2'), 1.1], [a('F3'), .9], [a('KNIPS', -.1), 1.1], [a('KNIPS'), .25], [a('F4'), .9], [a('AUF', .3), 1.0], [a('S0', .2), .35], [a('F5'), .6], [a('S2', -.2), .9], [a('N6'), 1.0], [a('S5'), 1.0], [a('F6'), 1.2], [e('F7'), 1.45], [a('S7'), .45], [a('N8'), .2], [a('P1'), .3], [a('P2'), .6], [a('N11'), .95], [a('ZETTEL', .95), 1.1], [w('P3', 8), 1.45], [a('TOT'), 1.0], [a('KNIPS2', -.25), .25], [a('AUF2'), .9], [a('S8'), 1.1], [w('S8', 3), 1.3], [schwarz - .02, 1.5], [schwarz, 0], [D, 0]])
dr = bett('drone_dunkel', 4, 1., 24.); mus += dr*stk[:, None]*.105
def puls(v, b, s, g):
    t = v
    while t < b: x = filt(np.sin(2*np.pi*73.4*zeit(.3))*np.exp(-zeit(.3)*14) + .3*np.sin(2*np.pi*146.8*zeit(.3))*np.exp(-zeit(.3)*24), 50, 900); leg(t, x, g, 0, mus); t += s
puls(a('N2'), a('KNIPS'), .5, .07); puls(a('S4', -.4), a('F6', -.3), .5, .07); puls(a('F6', -.3), e('F7'), .25, .085); puls(a('N11', .5), w('P3', 8), .5, .08)
uhr = [(587, 0), (554, .5), (587, 1.0), (440, 1.5), (466, 2.25), (392, 2.75)]
def spieluhr(t, g, tempo=1., stimmung=1.):
    for f, o in uhr:
        x = sum(ton(f*stimmung*h, 1.6, 3 + 2*h)*q for h, q in ((1, 1), (2.01, .35), (4.03, .12))); leg(t + o*tempo, hall(lang(x, .6), 1.6, 5200, .4), g, .25, mus)
spieluhr(a('S1', -.2), .030); spieluhr(a('S3', -.3), .030); spieluhr(a('S7', -.2), .030); spieluhr(a('N10', .1), .022, 1.1, .985); spieluhr(a('AUF2', .2), .050, 1.35, .945)
wv = np.minimum(1, zeit(3.5)*2)*np.minimum(1, (3.5 - zeit(3.5))/1.6); leg(a('N8', .2), np.stack([sum(np.sin(2*np.pi*f*zeit(3.5) + c)*g for f, g in ((146.8, 1), (185, .7), (220, .6), (293.7, .35)))*wv for c in (0, 1)], 1), .022, 0, mus)   # Erleichterung: warmer Dur-Klang
m = st*.92 + mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.42 + .43*duck[:, None]); m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
sf.write(B + '/teile.wav', np.stack([st.mean(1)*.92, (r*(.55 + .45*duck[:, None])).mean(1), (mus*duck[:, None]).mean(1), (fx*(.42 + .43*duck[:, None])).mean(1)], 1), SR, subtype='FLOAT')
print('Stimme %.1f dB, Musik+Zug %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(mus + r), q(fx), np.abs(m).max()))
sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1, s2 = sb(st*.92), sb(mus*duck[:, None] + r*(.55 + .45*duck[:, None]) + fx*(.42 + .43*duck[:, None]))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
