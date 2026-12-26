"""Ton fuer "Er hat meine Schuhe": Stimmen, dazu nur Aufnahmen aus klaenge/ im privaten Repo (KL=Ordner). Angst-Teppich, Herz und schiefe Geigen wachsen ueber den Film, drei Schrecks (Griff, Knie, Mund-Hand) stehen getrennt in schreck.wav.
KL=/pfad/klaenge python3 film/ton-unterbett.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json, schreckzeiten.json; danach schreckton.py misch   (zeiten.json = window.schnitte, TUT, SCHR, KNIE aus dem Film)"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.signal import fftconvolve
from schreckton import schlag, stille
from schritte import lade, filt, treffer, anschlag, einzeln, SR
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); SC = ZT['s']; D = P['dauer']; N = int(D*SR); TE = P['ende'] - .02; TL = .95
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t))   # Schnitt, der am naechsten liegt
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = int(ein*SR), int(aus*SR); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max()
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); rg = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = int(t*SR); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
stoffe = [st('stoff', .85, 1.35, .06, .15), st('vorhang_2', .95, 1.5, .08, .2), st('stoff', 1.55, 2.0, .05, .15), st('vorhang_3', .60, 1.1, .05, .2), st('vorhang_4', .35, .85, .05, .2)]; stoffe = [norm(filt(x, 180, 5200)) for x in stoffe]
dumpf = lambda n, hi=320, d=.55: norm(filt(st(n, 0, min(d, len(k(n))/SR), .002, .15), 38, hi))
# ---- Bett gibt nach, Rueckblick, Kopf
tr(schn(w('E0', 5)) + .06, norm(filt(st('diele_knarrt', .20, .62, .01, .1), 90, 5200)), .30, 'Latten biegen sich', .15)
g0 = schn(e('E1', -1.18)); tr(g0 + .40, stoffe[1], .22, 'Hand schliesst sich'); tr(g0 + .40, dumpf('koerper_faellt_4', 700, .3), .16, 'x', pruef=False); leg(at, g0 + .30, filt(st('erschrecken_1', .60, 1.15, .02, .15), 200, 7000), .13); tr(g0 + .74, stoffe[4], .22, 'Ruck nach unten')
tr(schn(a('DREH')) + .22, stoffe[2], .10, 'Kopf dreht'); tr(schn(a('DREH')) + .66, stoffe[0], .17, 'Hand schiebt zurueck')
# ---- Fuss wippt dreimal
tap = einzeln(k('hausschuhe_1')); t0 = schn(a('WIPP'))
for i in range(3): tr(t0 + (i + .5)/2.6, norm(filt(tap[(i*2) % len(tap)], 60, 1300)), .22 - .03*i, 'Schuhspitze tippt', -.1)
# ---- Schloss
t0 = schn(a('E3')); tr(t0 + .50, norm(filt(st('schluesselbund_2', 2.42, 2.75, .004, .1), 500, 9000)), .10, 'Schluessel steckt', .1)
s0, s1 = w('E3', 4, .05), w('E3', 6, .75); tr(s0 + (s1 - s0)*.80, norm(st('schluessel_dreht', .95, 1.75, .02, .2)), .24, 'Schloss springt', .1)
leg(fx, schn(w('E3', 7)) + .1, filt(st('tuer_knarrt', .4, 1.7, .3, .5), 200, 3000), .018, .2)
# ---- Griff, Kabel, Tasten
tr(schn(a('GRIFF')) + .36, stoffe[3], .24, 'Griff wird fester'); t0 = schn(a('E5')); leg(fx, t0, norm(filt(st('stoff', .1, 1.6, .15, .3), 700, 5200)), .055, .1)
for i in (6, 7): tr(w('E5', i, .12), norm(filt(st('taste_rekorder_1', 0, .14, .001, .06), 900, 8000)), .11, 'Taste Eins', 0)
# ---- Handy auf den Teppich
t0 = schn(a('E6')); tr(t0 + .54, dumpf('koerper_faellt_4', 900, .35), .24, 'Handy auf den Teppich'); tr(t0 + .54, stoffe[0], .07, 'x', pruef=False)
# ---- Freiton oben und Surren unten: gleiche Uhr
hk = np.clip(np.minimum(np.arange(int(TL*SR))/SR/.03, (TL - np.arange(int(TL*SR))/SR)/.10), 0, 1)
v = k('handy_vibriert'); L = []; [L.append(v[int(q*SR):int((q + .22)*SR)]) for q in (.10, .60, 1.10, 1.58, 2.07, 2.57)]; ub = int(.05*SR); br = L[0].copy()
for x in L[1:]: f = np.linspace(0, 1, ub); br = np.concatenate([br[:-ub], br[-ub:]*np.sqrt(1 - f) + x[:ub]*np.sqrt(f), x[ub:]])
br = norm(np.resize(br, len(hk)) if len(br) < len(hk) else br[:len(hk)])*hk; fr = norm(k('freiton_1')[int(.5*SR):int(.5*SR) + len(hk)])*hk; TU = [t for t in ZT['t'] if t < TE - .2]; still0, still1 = schn(a('STILL')), a('E10')
for t in TU:
    l = np.interp(t, [TU[0], a('E8'), a('E9'), still0, still0 + .1, a('E11'), TE], [.7, .8, .55, .8, 1.0, .9, 1.25]); n = int((TE - t)*SR)
    leg(rg, t, filt(br, 70, 2600)[:n], .078*l, -.12); leg(rg, t, hall(filt(fr, 250, 1500), .5, 1500, .25)[:n], .036*l, .22); EV.append([round(t, 3), 'Klingelton und Surren'])
tr(schn(a('WEND')) + .30, stoffe[2], .10, 'Handy heben', -.1, pruef=False)
# ---- Aufstehen, zwei Schritte im Stand, Knie
t0 = schn(a('E9')); tr(t0 + .42, norm(filt(st('diele_knarrt', .78, 1.30, .01, .1), 90, 5000)), .30, 'Latten federn hoch', .1); leg(fx, t0 + .1, stoffe[1], .10)
for i, t in enumerate(ZT['r']): tr(t, norm(filt(tap[(i*2 + 1) % len(tap)], 50, 1500)), .30, 'Schuh setzt auf', .15 - .2*i); tr(t, dumpf('koerper_faellt_2', 260, .3), .34, 'x', .1, pruef=False); leg(fx, t - .36, stoffe[2*i], .07)
for i, t in enumerate(ZT['k']): tr(t, dumpf(['koerper_faellt_1', 'koerper_faellt_4'][i], 420, .4), .50, 'Knie auf den Boden', .1 - .2*i); leg(fx, t - .30, stoffe[3 + i], .09)
t0 = schn(a('WILL')); tr(t0 + .55, stoffe[0], .20, 'Hand drueckt fester')
# ---- dritte Hand dreht sich, Lippen loesen sich nass
t3 = w('E11', 9, .02); tr(t3 + .30, stoffe[3], .13, 'Hand dreht sich', -.3); wt = k('wassertropfen_2'); i = int(anschlag(wt)*SR); nass = norm(filt(rand(wt[max(0, i - 480):i + int(.16*SR)], .003, .08), 200, 5000))
t0 = schn(a('MUND'))
for d, g, te in ((.20, .085, .62), (.60, .05, .75), (1.95, .05, .55)): tr(t0 + d, nass, g, 'Lippen', -.2, te, pruef=False)
# ---- Nasenatem, nur wo sie zu sehen ist und nichts gesprochen wird
at_ = filt(k('atem_frau'), 420, 3600); zu = [(.15, 1.45), (1.45, 3.05), (3.1, 5.0)]
for i, (t, g) in enumerate([(.0, .020), (a('DREH', .05), .040), (t0 * 0 + a('WIPP', 1.0), .030), (e('E3', .05), .045), (a('GRIFF', .1), .040), (e('F2', -.1), .025), (e('F3', -.1), .020), (a('AUG', .05), .055), (e('J0', -.1), .050), (a('WILL', .55), .060), (e('E11', -.4), .035)]): p, q = zu[i % 3]; leg(at, t, rand(at_[int(p*SR):int(min(q, p + 1.35)*SR)], .08, .25), g*1.6, .08)
# ---- ein tiefer Ton ab dem ersten Klingeln, bricht mit dem Anruf ab
dr = filt(k('drone_dunkel'), 32, 420); nn = int((TE - TU[0])*SR); q = int(4*SR); a1, a2 = dr[int(1*SR):int(26*SR)], dr[int(6*SR):int(26*SR)]; f = np.linspace(0, 1, q); lang = np.concatenate([a1[:-q], a1[-q:]*np.sqrt(1 - f) + a2[:q]*np.sqrt(f), a2[q:]])[:nn]; zt = TU[0] + np.arange(len(lang))/SR
lang = lang/np.sqrt((lang**2).mean())*np.interp(zt, [TU[0], TU[0] + 4, a('E9'), a('KNIE'), still0 - .05, still0 + .02, e('E10'), a('E11'), TE], [0, .35, .5, .8, .8, .25, .6, .8, 1.5]); leg(mus, TU[0], rand(lang, .5, .006), .016)
# ---- Spannung aus Angst ueber den ganzen Film, unter den Stimmen leise, vor jedem Schreck weg
eb = lambda x: x/np.sqrt((x**2).mean() + 1e-12)
def spur(n, t0, t1, kurve, g, ab=0., tief=None, hoch=None, pan=0.):
    x = filt(k(n), tief, hoch)[int(ab*SR):]; x = eb(x[:int((t1 - t0)*SR)]); z = t0 + np.arange(len(x))/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), min(1.5, len(x)/SR/3), min(1.2, len(x)/SR/3)), g, pan)
S1, S2, S3 = schn(a('GRIFF')) + .40, ZT['k'][0], schn(a('MUND')) + 2.40
for i, (t0, t1) in enumerate([(.3, 20.5), (18.5, S1), (S1 + .5, 56), (53.5, S2), (S2 + 1.0, S3 - 1.0)]): spur(f'spannung_teppich_{1 + i % 2}', t0, t1, [(t0, .45 if i == 0 else .8), (t1, .8 if i == 0 else 1.15)], .0125, 1.0, 32, 2600)
spur('geigen_steigen_1', S1 - 14, S1, [(S1 - 14, .25), (S1, 1.)], .0065, 0, 200, 6500, -.3)
spur('herz_schneller_1', S1 - 13.5, S1, [(S1 - 13.5, .4), (S1, 1.)], .013, 0, 30, 1400)
spur('herz_schneller_2', S2 - 14.5, S2, [(S2 - 14.5, .5), (S2, 1.1)], .015, 0, 30, 1400)
spur('geigen_steigen_2', S2 - 12, S2, [(S2 - 12, .25), (S2, 1.1)], .0075, 1, 200, 6500, .3)
spur('herz_schneller_1', S3 - 17, S3 - 2.0, [(S3 - 17, .6), (S3 - 2, 1.4)], .016, 0, 30, 1400)
spur('geigen_steigen_1', S3 - 16.5, S3 - 1.8, [(S3 - 16.5, .3), (S3 - 2, 1.5)], .0080, 0, 200, 6500)
# ---- drei Schrecks, der letzte ist der staerkste
DICHT = 7; sch = np.zeros((N, 2)); z = np.zeros((N, 2)); T = np.arange(N)/SR
for t, n, g, frei in ((S1, ('schreck_schlag_2', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_1'), .95, a('F2')), (S2, ('schreck_schlag_1', 'schrei_verzerrt_2', 'geigen_reissen_1', 'knochen_brechen_1'), .90, a('J0', .05)), (S3, ('schreck_schlag_2', 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_2', 'schrei_verzerrt_2', 'schreck_schlag_1'), 1.12, D - .1)):
    y = np.zeros((N, 2)); schlag(y, t, [k(q) for q in n], [.4] + [1.] * (len(n) - 1) if t == S1 else None); y = filt(y[:, 0], 45), filt(y[:, 1], 45); y = np.stack(y, 1); y = np.tanh(y/np.abs(y).max()*DICHT)   # verzerrt und dicht, sonst drueckt der Begrenzer ihn leise
    sch += y*g*np.interp(T, [t + (frei - t)*.45, frei], [1, .0])[:, None]; EV.append([round(float(t), 3), 'Schreck'])
stille(mus, S1, .55, .15); stille(mus, S2, .85, .2); stille(mus, S3, 1.7, .5)
stille(rg, S3, 1.0, .3, .12); stille(fx, S3, .6, .1, .3); stille(rg, S2, .8, .2, .12)
tr(S3 - 1.5, norm(filt(st('diele_knarrt', .78, 1.30, .05, .2), 200, 5000)), .05, 'leises Knarren', .3, pruef=False)
# ---- Stimmen: Erzaehlerin nah, Fluestern trocken und sehr nah, Jonas dumpf durch die Matratze
sp = np.zeros((N, 2)); PAN = dict(erz=0, fluestern=-.22, jonas=.12)
for n, g in (('erz', 1.), ('fluestern', 1.25), ('jonas', 1.5)):
    x = sf.read(f'{B}/spur_{n}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x))))
    if n == 'jonas': x = hall(filt(filt(x, 110, 2300), None, 3400), .45, 1700, .28)[:N]
    if n == 'erz': x = hall(filt(x, 70), .22, 3600, .05)[:N]
    if n == 'fluestern': x = filt(x, 90)
    sp += np.stack([x*np.sqrt((1 - PAN[n])/2), x*np.sqrt((1 + PAN[n])/2)], 1)*1.414*g
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .55*np.clip(h/.05, 0, 1); mduck = 1 - .76*np.clip(h/.04, 0, 1)
m = sp*.92 + rg*(.1 + .9*duck[:, None]) + fx*(.45 + .55*duck[:, None]) + at*duck[:, None] + mus*mduck[:, None]; m[int(S3*SR):] *= np.exp(-np.arange(N - int(S3*SR))/SR*6)[:, None]; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump([float(q) for q in (S1, S2, S3)], open(B + '/schreckzeiten.json', 'w')); sf.write(B + '/fx.wav', (fx + rg)/max(1, np.abs(fx + rg).max()), SR, subtype='FLOAT'); json.dump([q for q in EV if q[1] != 'x'], open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); H = rg*(.1 + .9*duck[:, None]) + fx*(.45 + .55*duck[:, None]) + at*duck[:, None] + mus*mduck[:, None]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(H[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w')))
M = mus*mduck[:, None]; print('Musik unter Stimme dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(M[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w') and z['a'] > TU[0]))
