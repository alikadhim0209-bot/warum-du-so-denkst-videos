"""Ton fuer "Mach kein Licht an": Stimmen, dazu nur echte Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
Der Zug kuendigt sich mit Kuhglocken an; wenn sie im Hof halten, bricht das Laeuten ab und es ist rund zwei Sekunden fast still.
KL=/pfad/klaenge python3 film/ton-raunacht.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (vorher: node film/rn-zeiten.js <build> -> zeiten.json)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; SC = ZT['s'] + [D]; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); _k = {}
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name=None, pan=0., tempo=1.): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if name else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); y = np.take(x, int(ab*SR) + np.arange(n), mode='wrap'); q = t0 + np.arange(n)/SR; leg(z, t0, rand(y*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
# ---- Der Zug: Glocken im Marsch und Fuesse im Schnee; draussen nah, drinnen gedaempft, mit dem Halt bricht es ab
ZUG = .45*rms(filt(k('kuhglocken_zug_1'), 140, 9000)); DUMPF = .50*rms(filt(k('kuhglocken_zug_1'), 120, 900)); SCHN = .60*rms(filt(k('schritte_schnee_1'), 120, 7000)); halt = ZT['halt']; EIN = norm(rand(filt(k('kuhglocke_einzeln_1'), 140, 9000), .001, .8))
s2, s1 = schn(2.62), schn(a('E1')); teppich(fx, ZUG, 0, s2, [(0, .75), (s2, 1)], .050, .2, ein=.01); teppich(fx, SCHN, 0, s2, [(0, 1), (s2, 1)], .026, .1); teppich(fx, DUMPF, s2 - .02, s1, [(s2, 1), (4.7, .8), (s1, .5)], .045, .2 + s2)
ws = schn(w('E2', 15)); hs = schn(e('E1', .30)); wl = rms(filt(k('wind'), 160, 1500)); teppich(fx, wl, hs - .4, ws, [(hs - .4, 0), (hs + .4, 1), (schn(w('E2', 5, -.12)), .9), (schn(w('E2', 5, -.12)) + .05, .35), (ws, .3)], .0075, 5); teppich(fx, ZUG, s1 - .02, hs, [(s1, .5), (hs - .8, .45), (hs, .1)], .040, 6.5); teppich(fx, SCHN, s1, hs, [(s1, .7), (hs, .3)], .020, 3)
gl = w('E2', 17); ws = schn(w('E2', 15)); tr(ws + .20, hall(filt(EIN[:int(1.4*SR)], 150, 3200), .6, 2000, .2), .15, 'Glocke weckt sie', -.2); s3 = schn(a('E3')); teppich(fx, DUMPF, ws + .5, s3, [(ws + .5, .1), (gl, .6), (s3, 1)], .040, 11)
wi, z5 = schn(w('E3', 3, -.12)), schn(a('E3', 5.22)); teppich(fx, ZUG, s3 - .02, wi, [(s3, .9), (wi, 1)], .042, 13.2); teppich(fx, SCHN, s3, wi, [(s3, 1), (wi, 1)], .024, 1)
teppich(fx, DUMPF, wi - .02, z5, [(wi, 1), (z5, .8)], .040, 16.2); s4 = schn(a('E4', -.14)); teppich(fx, ZUG, z5 - .02, s4, [(z5, .75), (s4, .6)], .038, 18.6); teppich(fx, SCHN, z5, s4, [(z5, .8), (s4, .6)], .020, 4)
teppich(fx, DUMPF, s4 - .02, halt, [(s4, .9), (halt - .6, .75), (halt, .5)], .040, 2.0, aus=.10); tr(halt, hall(filt(EIN[:int(1.5*SR)], 150, 2600), .5, 1800, .2), .13, 'Letzte Glocke, dann Stille')
# ---- Dachkammer: Hand am Schalter zuckt weg, Decke, Wischen am Glas, Frost knackt
FR = k('holz_frost_1'); frost = lambda t0, d, hi=5200: norm(rand(filt(FR[int(t0*SR):int((t0 + d)*SR)], 120, hi), .004, .3))
hf = np.sqrt(np.convolve(FR**2, np.ones(2400)/2400, 'same')); KN = []   # die kraeftigsten Knackser der Aufnahme
for i in np.argsort(hf[::480])[::-1]*480:
    if all(abs(i - q) > .7*SR for q in KN) and .1*SR < i < len(FR) - .9*SR: KN.append(i)
    if len(KN) == 6: break
knack = [norm(rand(filt(FR[int(i - .06*SR):int(i + .55*SR)], 110, 5000), .003, .3)) for i in KN]
leg(fx, w('E0', 14, .02), norm(filt(st('stoff', .85, 1.35, .03, .2), 300, 5000)), .06, .3)
leg(fx, w('E2', 17, -.10), norm(filt(st('stoff', .2, 1.3, .1, .3), 200, 4200)), .08)
wi0 = w('E3', 3, .1); leg(fx, wi0 + .25, norm(filt(st('stoff', .9, 1.9, .15, .25), 700, 6500)), .055, .1)
for t, n, g, p in ((a('E1', .95), 0, .10, -.2), (w('E1', 5), 1, .10, .2), (w('E3', 14, .1), 2, .11, 0), (w('E3', 15, .3), 3, .10, .1), (w('E5', 8, .5), 4, .06, 0)): tr(t, knack[n % len(knack)], g, None, p)
leg(fx, ZT['mund'] - .15, norm(filt(st('stoff', .95, 1.5, .05, .25), 250, 4500)), .06)
# ---- Alle schauen gleichzeitig hoch: ein einziger dumpfer Schlag, Felle rascheln
tr(ZT['hoch'] + .10, norm(filt(st('schlag_tief', 0, 2.6, .001, 2.0), 30, 380)), .17, 'Alle schauen hoch'); leg(fx, ZT['hoch'], norm(filt(st('stoff', .85, 1.5, .02, .3), 150, 1700)), .10)
# ---- Treppe: jeder Schritt genau auf der Stufe
S = Schritte(KL); L = [[t, 'resi', 'Left' if i % 2 else 'Right', 'treppe', 'joggen'] for i, t in enumerate(ZT['stufen']) if t < schn(a('E7'))]; EV += S.setze(fx, L, boden='treppe', laut=.115)
# ---- Stube: Glut im Kachelofen ganz leise, Tuch, Maske auf dem Tisch, Haende
o0 = schn(a('E7')); tu = schn(a('TUER')); of = rms(filt(k('turm_ofen'), 180, 5200)); teppich(fx, of, o0, a('HEBT'), [(o0, 1), (a('D0'), .7), (a('HEBT'), .5)], .0050, 1, -.4, .3, .4)
leg(fx, a('HEBT', .08), norm(filt(st('stoff', .1, .9, .1, .3), 200, 3800)), .065); m0 = schn(a('HEBT', .74)); m1 = schn(a('O1', -.12)); km = norm(rand(filt(k('kauen_nass_2')[int(.1*SR):int((.1 + m1 - m0)*SR)], 150, 5200), .02, .10)); leg(fx, m0, km, .10)
hz = norm(filt(st('schritt_holz_2', max(0, anschlag(k('schritt_holz_2')) - .02), anschlag(k('schritt_holz_2')) + .22, .002, .12), 160, 2600)); tr(ZT['legen'] - .02, hz, .16, 'Maske liegt auf dem Tisch')
# ---- Kammertuer: Finger kratzen ueber die Diele
kr = k('kratzen_1'); i0 = anschlag(kr); tr(ZT['hand'], norm(rand(filt(kr[int(max(0, i0 - .02)*SR):int((i0 + .80)*SR)], 250, 5200), .002, .12)), .13, 'Finger kratzen am Boden', .35)
# ---- Haustuer geht auf: Knarren, Wind, die Glocken stehen davor
kn = filt(k('tuer_knarrt'), 140, 4800); tr(ZT['tuer'] + .02, norm(hall(rand(kn[int(max(0, anschlag(kn) - .02)*SR):int((anschlag(kn) + 1.5)*SR)], .002, .35), .4, 2400, .15)), .20, 'Haustuer geht auf')
e10 = schn(a('E10')); wd = rms(filt(k('wind'), 160, 1800)); teppich(fx, wd, ZT['tuer'] + .1, e10 + .5, [(ZT['tuer'], 0), (ZT['tuer'] + .7, 1), (e10, .7), (e10 + .5, 0)], .022, 3); tr(ZT['tuer'] + .95, hall(EIN[:int(1.3*SR)], .3, 3000, .1), .10, 'Glocke in der Tuer', .1)
for i, t in enumerate((w('E9', 2, -.35), a('E10', 1.2), a('E10', 3.6), a('E10', 5.4), a('E10', 7.2))): tr(t, knack[(i + 2) % len(knack)], .045, None, (.4, -.4)[i % 2])
teppich(fx, DUMPF, e10, schn(a('E11')), [(e10, .25), (a('E10', 4), .5), (a('E11'), .9)], .010, 7, 0, .4, .3)
# ---- Schluss: kein Atem mehr, das Holz waechst, hinter ihr knarrt die Diele, dann Oma
se = schn(a('SCHLUSS')); di = filt(k('diele_knarrt'), 200, 3400); i1 = anschlag(k('diele_knarrt')); di = norm(di[max(0, int((i1 - .03)*SR)):])
for t, n, g in ((a('E11', 2.0), 0, .07), (a('E11', 2.9), 1, .09), (a('E11', 3.6), 2, .10), (se + .55, 3, .15), (se + 1.05, 4, .15), (se + 1.5, 5, .13)): tr(t, knack[n % len(knack)], g, None, -.25)
tr(se - .85, rand(di[:int(.8*SR)], .002, .3), .10, None, .4); tr(se + .04, norm(filt(st('schlag_tief', 0, 3.0, .001, 2.2), 30, 420)), .42, 'Oma steht hinter ihr'); leg(fx, se + .02, norm(filt(st('stoff', 1.5, 2.1, .003, .3), 150, 2400)), .10, .4)
ta = schn(a('TAFEL')); teppich(fx, wd, ta - .1, D - .02, [(ta - .1, 0), (ta + .4, 1), (D - .5, .8), (D, 0)], .012, 9); tr(ta + .45, hall(filt(EIN[:int(2.0*SR)], 150, 5000), .8, 2600, .3), .12, 'Glocke auf der Schlusstafel', -.2)
# ---- Atem: nur wo man ihn sieht (Wolken), nach der Treppe Keuchen
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4)
def puste(t, d, g):
    s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 350, 4200); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 400, 5000); leg(at, max(0, t - .32 - m/SR), s, g*.45)
F = [(s2, s1, .035), (w('E2', 17), s3, .05), (wi, z5, .035), (s4, schn(w('E4', 13)), .045), (schn(a('E6')), schn(a('LAUF')), .045), (schn(a('LAUF')), o0, .085), (o0, o0 + 1.2, .05), (schn(a('E8')), schn(w('E8', 5)), .05), (schn(w('K0', 6)), tu, .04)]
for t, d, _ in ZT['hauch']:
    for t0, t1, g in F:
        if t0 - .05 < t < t1 - .1 and not a('D0', -.4) < t < e('D0'): puste(t, d, g); break
leg(at, a('E11', .02), norm(rand(filt(k('atem_frau'), 380, 3800)[int(.05*SR):int(.62*SR)], .01, .15)), .13)
# ---- Musik: ein tiefer Ton, nur an wenigen Stellen
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)])
def flaeche(t0, t1, kurve, g): teppich(mus, dr, t0, t1, kurve, g*.62, 0, 0, .3, .05)
flaeche(.05, hs, [(.05, .5), (4.7, 1), (a('E1'), .66), (e('E1'), .9), (hs, 0)], .013); flaeche(a('E3', 5), halt, [(a('E3', 5), 0), (w('E3', 14), 1), (a('E4'), .6), (halt - .3, .9), (halt, 0)], .013)
flaeche(ZT['hoch'], schn(a('E7')), [(ZT['hoch'], .6), (a('E6'), .9), (a('LAUF'), 1.5), (a('E7', -.1), 1.2), (a('E7'), .2)], .015); flaeche(a('E8', 1), schn(a('HEBT', .74)), [(a('E8', 1), 0), (a('E8', 3), .8), (a('HEBT', .74), 1.1)], .013)
flaeche(a('K0'), tu, [(a('K0'), .4), (a('E9'), .9), (tu, 1.2)], .013); flaeche(e10, a('E11'), [(e10, .5), (a('E10', 5), 1), (a('E11', -.1), 1.4), (a('E11'), 0)], .013); flaeche(a('E11', 1.2), e('SCHLUSS'), [(a('E11', 1.2), 0), (se, 1.2), (e('SCHLUSS', -.3), 1.6), (e('SCHLUSS'), 0)], .017)
# ---- Fast Stille, wenn die Glocken schweigen: die letzte Glocke klingt aus, sonst nichts
stille = (halt + 1.1, a('E5', -.02))
# ---- Stimmen
sp = np.zeros((N, 2))
for n_, gn, pan in (('erz', 1., 0), ('du', 1.05, 0), ('oma', 1.05, 0), ('kammer', 1.15, .18)):
    x = sf.read(f'{B}/spur_{n_}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75)
    if n_ in ('du', 'oma'): x = hall(x, .32, 3000, .09)[:N]
    if n_ == 'erz': x = hall(x, .24, 3600, .05)[:N]
    if n_ == 'kammer': x = filt(x, 170, None); y = .72*filt(x, None, 1500) + .30*x; y = hall(y, .28, 1500, .22)[:N]; x = y*np.sqrt((x**2).sum()/max(1e-9, (y**2).sum()))   # hinter der Holztuer, aber verstaendlich
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*gn
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1)
HG = fx*(.45 + .55*duck[:, None]) + at*duck[:, None] + mus*(.4 + .6*duck[:, None]); m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w')))
print('Musik unter Stimme dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db((mus*(.4 + .6*duck[:, None]))[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Stille', [round(q, 2) for q in stille], f'{db(m[int(stille[0]*SR):int(stille[1]*SR)]):.0f} dB'); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
