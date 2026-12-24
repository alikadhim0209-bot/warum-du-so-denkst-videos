"""Ton fuer "Der Schluesseldienst": Stimmen, Geraeusche von ElevenLabs, Musik des Nutzers. Nichts wird selbst erzeugt, Aufnahmen werden nur bearbeitet (Hall, Filter, Blenden, Tonhoehe).
python3 ton-schluesseldienst.py <build> <klangordner mit WAV> <musikordner> -> roh.wav   (Klaenge und Musik liegen im privaten Repo, nicht hier)"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; KO = sys.argv[2]; ND = sys.argv[3]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(29)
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
lang = lambda x, d: np.pad(x, (0, int(d*SR)))
def klang(name, von=0, bis=None, tempo=1., lo=None, hi=None, ein=4, aus=60, raum=0., d=.6):
    """Ausschnitt einer Aufnahme; lauteste 50 ms haben Pegel 1. tempo < 1 = langsamer und tiefer."""
    x = sf.read(f'{KO}/{name}.wav')[0][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: i = np.arange(0, len(x) - 1, tempo); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = np.stack([filt(x[:, c], lo, hi) for c in (0, 1)], 1); n, m = max(1, int(ein*SR/1000)), min(len(x)//2, int(aus*SR/1000)); x[:n] *= np.linspace(0, 1, n)[:, None]; x[-m:] *= (np.linspace(1, 0, m)**1.5)[:, None]
    x = x/np.sqrt(fftconvolve((x**2).mean(1), np.ones(2400)/2400, 'same').max() + 1e-12)
    if raum: x = np.pad(x, ((0, int(d*SR)), (0, 0))); x = np.stack([hall(x[:, c], d, 2600, raum) for c in (0, 1)], 1)
    return x
tief = lambda t, g, tempo=1., d=2.6: leg(t - .06, klang('schlag_tief', 0, d*tempo, tempo, aus=1200), g)
HOLZ = [(.0, .60), (1.02, 1.62), (2.02, 2.62), (3.02, 3.62), (3.99, 4.59), (4.98, 5.58), (6.98, 7.58), (7.92, 8.5), (8.86, 9.4)]; FLUR = [(1.44, 1.98), (2.08, 2.62), (2.75, 3.3), (3.41, 3.95)]
def schritt(t, i, g, pan=0, raum=.12, tempo=1.): leg(t - .05, klang('schritte_holz', *HOLZ[i % len(HOLZ)], tempo=tempo, raum=raum), g, pan)
zu = a('M13', 2.02)   # Luke schlaegt zu (wie TZU im Film)
# ---- Stimmen
st = np.zeros((N, 2)); PAN = dict(mann=-.10, schlosser=.10, anna=0)
for n in ('mann', 'schlosser', 'anna'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x)))
    y = hall(x, .55, 3800, .13)   # Treppenhaus
    if n == 'schlosser': i = int(a('S12', -.1)*SR); x[i:int(e('S13', .1)*SR)] *= 1.25; y[i:] = hall(x, .28, 3600, .08)[i:]   # in der Wohnung trockener
    if n == 'anna': y = hall(x, .28, 3800, .08)
    if n == 'mann': i = int(a('M12', -.2)*SR); y[i:] = (hall(x, 1.1, 2600, .22) + filt(x, None, 420)*.35)[i:]   # vom Dachboden herab
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .62*np.clip(huelle/.06, 0, 1)
# ---- Geraeusche
for i, (k, g) in enumerate(((0.04, .022), (.46, .026))): leg(k, klang('schritte_flur', *FLUR[i], raum=.3, d=.9), g, -.3)
tief(.25, .035); tief(w('M0', 7), .07, 1.1); leg(w('S0', 1) - .05, klang('stoff', .05, .45, hi=3800, ein=50, aus=120), .016, .3)
for i, (k, d) in enumerate((('M1', -.30), ('M4', -.30), ('M10', -.42))): leg(a(k, d), klang('atem_mann', *((.15, .55), (2.9, 3.35), (8.2, 8.62))[i], ein=60, aus=120), .010, -.1)
leg(a('A3', -.42), klang('atem_frau', .15, .60, ein=40, aus=100), .018)
leg(a('S2', -.12), klang('stoff', .6, 1.0, hi=3800, ein=50, aus=120), .018, .3); leg(w('S2', 3) - .02, klang('klinke_ruettelt', .86, 1.02, 1.3, 500), .022, .4); tief(w('S2', 3), .08, 1.05)   # Finger tippt ans Klingelschild
tief(w('S4', 6), .07, 1.1); tief(w('M5', 1), .12, .95, 3.0)
leg(w('M7', 3) - .02, klang('diele_knarrt', .20, .80, 1.1, raum=.2), .018, -.3); leg(a('S8', -.1), klang('stoff', 1.1, 1.6, hi=3800, ein=50, aus=120), .018, .2)
# Werkzeug am Schloss: hoerbare Arbeit, unter der Sprache leiser
leg(a('WERK'), klang('stoff', 1.7, 2.2, hi=3800, ein=50, aus=120), .022, .2)
WERKZEUG = [('werkzeug_schloss', 0, .30), ('schluessel_dreht', .58, .84), ('werkzeug_schloss', 2.42, 2.95), ('schluessel_dreht', .82, 1.08), ('werkzeug_schloss', 7.10, 7.50), ('schluessel_dreht', 1.70, 1.90), ('werkzeug_schloss', 5.10, 5.60), ('klinke_ruettelt', .40, .60), ('werkzeug_schloss', 10.55, 11.0)]
t0, k = a('WERK', .25), 0
while t0 < a('KLICK', .20): leg(t0, klang(*WERKZEUG[k % 9], [1., 1.08, .94][k % 3], 250, aus=90, raum=.12), (.075 + .030*R.random())*(.20 + .80*(duck[int((t0 - .15)*SR):int((t0 + .3)*SR)].min() - .38)/.62), .1 + .15*R.random()); t0 += .34 + .62*R.random(); k += 1
tief(w('S9', 4), .08, 1.08); tief(w('M9', 6), .07, 1.); leg(w('M9', 6) - .02, klang('dachboden_schritte', 4.70, 5.6, raum=.3, d=1.2), .020, .1)
tief(w('M10', 5), .11, .85, 3.2)
leg(a('KLICK', .54) - .17, klang('schluessel_dreht', 1.91, 2.70, raum=.25, d=.8), .110, .1); tief(a('KLICK', .56), .06, 1.15)   # Riegel springt zurueck
leg(a('AUF', .06), klang('tuer_knarrt', .10, 1.70, ein=60, aus=250, raum=.25, d=1.), .050, .2); tief(a('AUF', .1), .10, .8, 3.2)
for k in range(6):   # der Mann geht hinein; ueber die dritte Diele steigt er
    if k != 3: schritt(a('WEG', .30) + k*.55, k, .095*(1 - .10*k), -.1, .25)
leg(a('WEG', 3.75), klang('dachboden_schritte', 9.40, 10.3, raum=.4, d=1.2), .016, .2)
for o, i in ((.10, 6), (.62, 7)): schritt(a('KNARZ') + o, i, .085)
leg(a('KNARZ', 1.10), klang('diele_knarrt', .84, 1.5, .85, raum=.15), .070); leg(a('KNARZ', .98), klang('schritte_holz', 9.78, 10.05), .035); tief(a('KNARZ', 1.25), .09, 1.)
tief(w('S13', 3), .08, 1.1)
leg(a('LICHT', .12), klang('stoff', .05, .75, .9, hi=3800, ein=50, aus=120), .034, -.3); leg(a('LICHT', .50), klang('stoff', 1.5, 2.1, hi=3800, ein=50, aus=120), .028, -.3)   # Maentel
leg(a('LICHT', .77) - .05, klang('lichtschalter', 1.46, 1.75, raum=.10), .060, -.2)
tief(a('A0', -.18), .20, 1.1); leg(a('A0', -.30), klang('schreck', .10, 1.6, aus=900), .13)
tief(w('A1', 5), .17, .85, 3.2); tief(w('A2', 4), .09, 1.05); tief(w('A2', 7), .13, .9)
# Poltern ueber der Decke: Schritte von oben, danach Stille
leg(a('POCH') + .02, klang('dachboden_schritte', 12.24, 12.90, .92, None, 1500, raum=.35, d=1.2), .11, .1); leg(a('POCH') + .60, klang('dachboden_schritte', 10.85, 11.9, .92, None, 1500, raum=.35, d=1.2), .085, .1)
tief(w('A3', 4), .19, .8, 3.4)
for k, (o, v, b, g) in enumerate(((.10, 4.26, 4.36, .7), (.30, 2.33, 2.55, .6), (.50, 4.56, 4.75, .8), (.69, 4.36, 4.54, .8), (.86, 4.26, 4.36, .9), (1.02, 4.56, 4.75, 1.))): leg(a('LUKE') + o, klang('leiter_rattert', v, b, 1 + .03*k, raum=.25, d=.8), .060*g, (-1)**k*.15)
leg(a('LUKE', 1.20) - .51, klang('leiter_hoch', 0, .9, raum=.3, d=.9), .11)   # Leiter wird hochgezogen
tief(a('M12', -.20), .17, .75, 4.); leg(a('M12', -.5), klang('atem_mann', 2.9, 3.6, .85, ein=80, aus=200, raum=.3), .018)
tief(w('M12', 9), .17, .8, 3.4)
tq = a('M13', .55); leg(zu - (4.45 - 2.9), klang('spannung_steigt', 2.9, 4.45, ein=700, aus=15), .12)   # steigt an und bricht mit der Luke ab
leg(zu - .95, klang('luke_zu', 0, 1.84, raum=.4, d=1.7), .30); tief(zu, .24, .8, 4.)   # Luke schlaegt zu
for o, (v, b), g in ((1.50, (3.12, 3.8), .050), (2.15, (6.23, 6.95), .042), (2.80, (13.7, 14.6), .034)): leg(zu + o, klang('dachboden_schritte', v, b, .95, None, 1200, raum=.4, d=1.2), g, -.2 + .15*o)   # Schritte ueber einem, nachdem das Licht aus ist
# ---- Herzschlag
SCHLAEGE = [(0., .62), (2.74, 3.4), (5.61, 6.3)]
def herz(v, b, s0, s1, g0, g1):
    t = v; i = 0
    while t < b - .3: q = (t - v)/(b - v); leg(t, klang('herzschlag', *SCHLAEGE[i % 3], tempo=1.15, hi=400, aus=120), .16*(g0 + (g1 - g0)*q)); t += s0 + (s1 - s0)*q; i += 1
herz(w('M9', 3), a('KLICK', .3), .95, .74, .14, .30); herz(a('AUF', .3), a('LICHT', .6), 1.0, .78, .18, .38); herz(w('A1', 5), a('A3', -.1), .90, .62, .18, .42); herz(a('LUKE', 1.3), zu - .5, .78, .50, .30, .50)
# ---- Musik des Nutzers, nach Spannung gesetzt; Stille vor den Schreckstellen
STUECK = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', horror='Horror_Music').items()}
def stueck(a, b, name, ab, db, ein=2., aus=2.):
    """Musik von a bis b, im Stueck ab Sekunde ab; Lautheit geglaettet und im Mittel auf db gesetzt"""
    d = b - a; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d), '-i', STUECK[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    assert len(x) > (d - .1)*SR, (name, ab, d); x = np.stack([filt(x[:, c], 40, 5500) for c in (0, 1)], 1); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(401); f /= f.sum(); r = np.sqrt(np.convolve(np.pad(q, 200, mode='edge'), f, 'valid') + 1e-9)
    x *= np.interp(np.arange(len(x)), np.arange(k)*h, (r/np.median(r))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; leg(a, x, 1, 0, mus)
for q in [(.3, a('S2', -.1), 'doppel', 120, -40, 3, .5), (w('S2', 3), a('S5', -.2), 'unten', 100, -39, 1.5, 1), (a('S5', -.4), a('S8'), 'doppel', 180, -39, 2, 1.2), (a('WERK'), a('KLICK', .45), 'steigt', 30, -38, 2, .1),
          (a('AUF', .1), a('LICHT', .70), 'unten', 30, -37, 1.5, .06), (a('A0', -.1), a('S14', -.1), 'horror', 12, -36, .3, 1), (w('A1', 5), a('S16', -.1), 'doppel', 440, -38, 1.5, .4), (w('A3', 4), a('LUKE', 1.2), 'horror', 40, -36, .1, .3),
          (a('M12', -.3), zu - .02, 'steigt', 92, -36, 1., .02), (zu + .9, D - .05, 'unten', 60, -38, 1., 1.)]: stueck(*q)
# ---- Mischung: Musik in jedem Satz mindestens 20 dB unter der Stimme, Geraeusche mindestens 14
nl = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); SATZ = [z for z in Z.values() if z.get('w')]
def senke(x, ziel, tief):
    tk = np.arange(N//480 + 1)*.01; gk = np.ones(len(tk))
    for z in SATZ:
        i, j = int(z['a']*SR), int(z['b']*SR); f = nl(st[i:j]*.92) - nl(x[i:j]) - ziel
        if f < 0: g = 10**(max(f, -tief)/20); gk = np.minimum(gk, np.interp(tk, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, g, g, 1]))
    return x*np.interp(T, tk, gk)[:, None]
grund = senke(mus*.85*duck[:, None]**.5, 20, 14); fx = senke(fx*(.60 + .40*duck[:, None]), 14, 8)
m = st*.92 + grund + fx; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
rede = np.zeros(N, bool)
for z in SATZ: rede[int(z['a']*SR):int(z['b']*SR)] = True
ref = nl(st[rede]*.92); A = [(k, nl(st[int(z['a']*SR):int(z['b']*SR)]*.92) - nl(grund[int(z['a']*SR):int(z['b']*SR)]), nl(st[int(z['a']*SR):int(z['b']*SR)]*.92) - nl(fx[int(z['a']*SR):int(z['b']*SR)])) for k, z in Z.items() if z.get('w')]
P5 = [ref - nl(grund[i:i + SR//2]) for i in range(0, N - SR//2, SR//2) if not rede[i:i + SR//2].any()]
print('Stimme in den Saetzen %.1f dB; Musik darunter: in Saetzen mindestens %.1f dB, in Pausen mindestens %.1f dB, Spitze %.2f' % (ref, min(x[1] for x in A), min(P5), np.abs(m).max()))
print('Abstand Musik/Geraeusche je Satz:', ' '.join(f'{k}:{x:.0f}/{y:.0f}' for k, x, y in A))
