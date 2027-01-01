"""Ton fuer "Die 110 ruft an": Stimmen, Geraeusche nach anruf110-ton.md, Schrecke getrennt. Nur Aufnahmen aus den Sammlungen, nichts wird erzeugt.
  python3 film/ton-anruf110.py <build> <zentrale/sounds> <klaenge>   -> roh.wav, schreck.wav, fx.wav, ereignisse.json, mix.wav, schreckzeiten.txt
Alle Zeiten haengen an plan.json (Einstellung + Sekunde oder Satz), also nach neuen Aufnahmen einfach noch einmal laufen lassen."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schritte import Schritte, treffer, anschlag, filt, lade, SR
from schreckton import schlag, stille, misch
B, SND, KL = sys.argv[1:4]; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; N = int(P['dauer']*SR); T = np.arange(N)/SR; E0 = {q[0]: q[1] for q in P['szenen']}; E1 = {q[0]: q[2] for q in P['szenen']}
a = lambda k: Z[k]['a']; e = lambda k: Z[k]['w'][-1]['b']; w = lambda k, t, n=0: [q for q in Z[k]['w'] if q['t'].startswith(t)][n]['a']; db = lambda x: 10**(x/20); _c = {}
def k(n):   # Aufnahme, auf gleiche Kraft gebracht (lauteste 200 ms = -20 dB), damit die dB-Angaben unten vergleichbar sind
    if n not in _c:
        f = f'{SND}/{n}.mp3' if os.path.exists(f'{SND}/{n}.mp3') else f'{KL}/{n}.ogg'; x = filt(lade(f), 35); h = np.sqrt(np.convolve(x**2, np.ones(min(len(x), 9600))/9600, 'same').max()); _c[n] = x/h*.1
    return _c[n].copy()
def rand(x, auf=.004, ab=.03): x = x.copy(); n, m = int(auf*SR), int(ab*SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def teil(x, von, bis, ab=.05): return rand(x[int(von*SR):int(bis*SR)], .004, ab)
def hall(x, d=.9, hell=3800, g=.3): r = np.random.default_rng(5); n = int(d*SR); h = filt(r.standard_normal(n)*np.exp(-np.arange(n)/n*6.9), 180, hell); h /= np.sqrt((h**2).sum()); y = np.append(x, np.zeros(n)); return y + g*fftconvolve(y, h)[:len(y)]
def handy(x): return np.tanh(filt(filt(filt(x, 380, 3300), 380, 3300)*1.0, None, 3600)*5)/5   # klingt aus dem kleinen Lautsprecher
def kurve(*p): p = np.array(p, float); return db(np.interp(T, p[:, 0], p[:, 1]))
st, fx, am, mu, sch = (np.zeros((N, 2)) for _ in range(5)); EV = []
def setz(t, x, g, pan=0., name=None, ziel=None):
    treffer(fx if ziel is None else ziel, t, x, db(g), pan); name and EV.append([round(t, 3), name])
def leg(ziel, t, x, g=0., pan=0.):   # ab Dateianfang
    i = int(t*SR); v = max(0, -i); i = max(0, i); x = x[v:v + max(0, N - i)]
    for c, q in ((0, np.sqrt((1 - pan)/2)*1.414), (1, np.sqrt((1 + pan)/2)*1.414)): ziel[i:i + len(x), c] += x*db(g)*q
def lauf(ziel, von, bis, x, g, auf=.25, ab=.25, pan=0.):   # Teppich, weich aneinandergeblendet, ohne hoerbare Schleife
    n = int((bis - von)*SR); y = np.zeros(n); i = 0; b = min(int(1.0*SR), len(x)//4)
    while i < n:
        s = x.copy(); s[:b] *= np.sqrt(np.linspace(0, 1, b)) if i else 1; s[-b:] *= np.sqrt(np.linspace(1, 0, b)); m = min(len(s), n - i); y[i:i + m] += s[:m]; i += len(x) - b
    leg(ziel, von, rand(y, auf, ab), g, pan)
# ------------------------------------------------------------ Stimmen
for z in ('stimme', 'notruf', 'du', 'nachbarin'):
    s = sf.read(f'{B}/spur_{z}.wav')[0][:N]; s = np.pad(s, (0, N - len(s))); s = filt(s, 70)
    for n, q in Z.items():
        if q['wer'] != z: continue
        i, j = int((q['a'] - .02)*SR), min(N, int((q['b'] + .28)*SR)); i = max(0, i); x = s[i:j]
        if z in ('stimme', 'notruf'):
            y = handy(x); y *= np.sqrt((x**2).sum()/(y**2).sum())*db(1.); leg(st, i/SR, y, 0, -.12 if z == 'stimme' else -.06)
            if q['sz'] == 5: leg(st, i/SR + .012, hall(filt(x, 120, 520), .5, 900, .5), -13, .15)   # dieselbe Stimme durchs Holz
        elif z == 'du': leg(st, i/SR, hall(filt(x, None, 12000), .30, 4200, .07), dict(du0=-2.5, du2=-1).get(n, 0), 0)
        elif q['sz'] == 14: leg(st, i/SR, hall(filt(filt(x, 180, 1700), None, 2400), 1.3, 2200, .45), 1.0, .10)   # hinter ihrer Tuer
        else:   # zwei Muender, eine Stimme: leicht versetzt durch den Hall
            leg(st, i/SR, hall(x, 1.2, 3000, .30), 0, -.45); leg(st, i/SR + .024, hall(x, 1.4, 2600, .35), -5, .45)
# ------------------------------------------------------------ Raum, Neonroehre, Herz, Spannung
AB = Z['stimme3']['b']; S1 = E0[3] + .72; S3 = E0[13] + .03; S4 = E0[18] + 1.66; NZ = w('notruf0', 'Wir')
lauf(am, 0, P['dauer'], k('alltag-amb_flur'), -30, .02, .02)
for von, bis, g in ((E0[2], E1[3], -24), (E0[5], E1[5], -25), (E0[7], E1[7], -36), (E0[10] + 1.3, E0[10] + 3.1, -28), (E0[14], E1[14], -26), (E0[17], E0[18] + 1.5, -24), (E0[19], E1[19], -27)): lauf(am, von, bis, k('raum-trafo_brummen'), g, .06, .06)
am *= kurve((0, 0), (AB, 0), (AB + .03, -12), (E0[8] - .1, -12), (E0[8] + .4, 0), (999, 0))[:, None]
lauf(mu, E0[4], AB, k('mensch-herzschlag_handy'), -23, 1.5, .02); lauf(mu, E0[7] + .05, E0[8] + .1, k('mensch-herzschlag_handy'), -8, .05, .4)   # 2. Schreck: nur ihr Herz
lauf(mu, E0[10], w('notruf2', 'Blau'), k('mensch-herzschlag_handy'), -21, 1.5, .2); lauf(mu, E0[15], E0[16], k('mensch-herzschlag_handy'), -18, .5, .1)
lauf(mu, E0[16], E0[17], k('mensch-herzrasen_handy') * 1., -14, .3, .02)
te, dr = k('spannung_teppich_1')[int(1.0*SR):], k('drone_dunkel')[int(1.5*SR):]
lauf(mu, 0, S1 - .3, te, -22, .5, .4); lauf(mu, E0[4], AB, te, -20, 1.5, .015); lauf(mu, E0[8] + .3, NZ - .03, te, -22, 1.5, .03)
lauf(mu, e('notruf0') + .10, E1[11], dr, -15, .25, 1.2); lauf(mu, E0[10] + .9, E1[12] - 1.1, te, -17, 2., .3); lauf(mu, E0[14] + .6, E0[17], te, -18, 1., .02); lauf(mu, E0[14] + 1.4, E0[17], dr, -19, .6, .02)
lauf(mu, E0[19] + .5, P['dauer'], dr, -16, .8, .01)
g = k('geigen_steigen_1'); leg(mu, E0[17] - 7.95, teil(g, 0, 7.95, .02), -7)   # steigt bis zum Schluss der Wahl und reisst ab
# ------------------------------------------------------------ Geraeusche auf dem Bild
fa = k('faust_tuer_4'); hieb = teil(fa, 0, .19, .06); hieb = hall(hieb + 1.6*filt(hieb, 260), .8, 3200, .5)
i = anschlag(hieb); leg(fx, 0, hieb[int(max(0, i - .004)*SR):], 9); EV.append([.004, 'Schlag aufs Tuerblatt'])
at = k('atem_frau'); ein, aus_ = teil(at, 1.55, 2.25, .25), teil(at, 3.2, 3.95, .3)
leg(fx, 0.95 + E0[1], ein, -17, -.2); leg(fx, e('du0') + .12, aus_, -16); leg(fx, E0[7] + .5, aus_, -24); leg(fx, E0[8] + 1.5, ein, -20); leg(fx, E0[17] + 1.05, ein, -17); leg(fx, E0[17] + 1.62, aus_, -18)
setz(AB + .012, k('alltag-taste_klick'), -4, name='Auflegen')
for s, tief in ((.62, 1.), (1.18, 1.), (1.72, .86)): setz(E0[8] + s, handy(np.interp(np.arange(0, len(k('110-taste')) - 1, tief), np.arange(len(k('110-taste'))), k('110-taste')))*1.4, -9, name='Taste')
setz(E0[8] + 2.34, k('alltag-taste_klick'), -9, name='Hoerer'); leg(fx, E0[8] + 2.52, teil(handy(k('110-freizeichen')), 0, a('du4') - E0[8] - 2.52 - .10, .03)*1.3, -13)
setz(E0[9] + .09, teil(k('alltag-handy_ablegen'), .15, .34), -10, .1, 'Handy in die Schale')
ho = k('110-holz_biegt'); leg(fx, E0[10] + .55, hall(teil(ho, .2, 3.9, .8), .6, 2600, .2), -5, .1); setz(E0[10] + 1.12, teil(k('alltag-diele_knarrt'), 0, .5), -8, .1); setz(E0[10] + 3.62, teil(k('alltag-stuhl_knarrt'), .40, 1.0), -7, 0, 'Schraube')
b0, b1 = E0[11], w('notruf2', 'Blau') + .12; leg(fx, b0, rand(ho[int(1.0*SR):int((1.0 + b1 - b0)*SR)],   .15, .09), -11, .1)   # hoert bei "Blaulicht" auf
S = Schritte(KL); SJ = [q for q in json.load(open(B + '/schritte.json')) if q[4] == 'gehen' and q[1] == 'du']; EV += S.setze(fx, SJ, 'dielen', laut=.030)
ge = [q for q in json.load(open(B + '/schritte.json')) if q[4] == 'rennen' and q[1] == 'uf' and q[0] < S4]   # zwei Koerper, ein Klang: nur einmal
n18 = lambda t, _: .45 + .55*np.clip((t - E0[18])/1.5, 0, 1) if t < E0[20] else .65 + .35*np.clip((t - E0[20])/.9, 0, 1)
rn = np.zeros((N + SR, 2)); EV += S.setze(rn, ge, 'stein', laut=.40, naehe=n18)
e20 = [q for q in json.load(open(B + '/schritte.json')) if q[4] == 'rennen' and q[1] == 'uf' and q[0] > E0[20] and q[0] < E0[20] + .93]; EV += S.setze(rn, e20, 'stein', laut=.40, naehe=n18, seed=8)
for c in (0, 1): rn[:, c] += .5*filt(rn[:, c], None, 160)
fx += rn[:N]; hr = hall(rn.mean(1), 1.0, 2400, .22); hr = hr[:N + SR] - rn.mean(1); fx += hr[:N, None]
su = k('110-summen_hals')[int(.6*SR):int(4.2*SR)]; pu = lambda t0: .5 - .5*np.cos((T - t0)*2*np.pi*.85); sp = np.zeros((N, 2))
lauf(sp, E0[12] + .1, e('du6') + .1, su, -15, .2, .15); lauf(sp, a('notruf3') - .02, e('notruf3') + .02, su, -18, .1, .06); fx += sp*(.25 + .75*pu(E0[12]))[:, None]
sp = np.zeros((N, 2)); lauf(sp, E0[13] + .25, E0[14] + .50, su, 4, .2, .06); lauf(sp, E0[13] + .25, E0[14] + .50, np.interp(np.arange(0, len(su) - 1, 1.5), np.arange(len(su)), su), -1, .2, .06); q = pu(E0[13]); q[T >= E0[14]] = pu(E0[14] - .6)[T >= E0[14]]*.35; fx += sp*(.30 + .70*q)[:, None]
setz(E0[14] + .24, k('lichtschalter_1'), -14, .2, 'Lichtschalter'); leg(fx, E0[14] + .30, filt(k('hausschuhe_1')[:int(.75*SR)]*1., None, 1500), -19, .1)
kn = hall(k('110-kopf_dreht_knack'), .9, 4000, .35); setz(E0[14] + 1.45, kn, 2, 0, 'Koepfe drehen')
leg(fx, E0[15] + .05, rand(ho[int(1.2*SR):int(3.0*SR)][::-1], .3, .3), -19, .2); ke = k('110-tuerkette'); leg(fx, a('du8') - .75, hall(filt(teil(ke, .58, 1.55, .2), 250, 3000), 1.1, 2600, .5), -15, .3)
setz(w('du9', 'Dann') - .05 + .42, kn, 0, 0, 'Koepfe drehen'); setz(w('du9', 'Dann', 1) + .10, filt(k('klinke_1'), None, 5000), -11, .2, 'Klinke')
leg(fx, E0[17] + .05, filt(k('tuer_knarrt')[:int(.5*SR)], None, 4000)*rand(np.ones(int(.5*SR)), .1, .2), -22, .1); setz(E0[17] + .50, hall(teil(ke, 2.02, 2.72, .25), .8, 4500, .25), -8, .1, 'Kette spannt sich')
leg(fx, E0[19] + .02, teil(ke, .58, 1.3, .3), -9, .2); setz(E0[19] + .22, teil(k('alltag-stuhl_knarrt'), .5, .9), -14, .1)
ri = k('alltag-klingelton'); leg(fx, E0[20] + .02, ri[int(.12*SR):], -1.5, -.25); leg(fx, E0[20] + .02 + len(ri)/SR - .12, ri, -1.5, -.25)
setz(E0[20] + .98, hieb, 15, .2, 'Schlag aufs Tuerblatt')
# ------------------------------------------------------------ Mischung: unter den Stimmen alles leiser, in den Pausen darf die Spannung kommen
h = np.zeros(N)
for q in Z.values(): h[int(max(0, q['a'] - .12)*SR):int((q['b'] + .10)*SR)] = 1
n = int(.18*SR); h = fftconvolve(h, np.hanning(n)/np.hanning(n).sum(), 'same').clip(0, 1); mu *= db(-7*h)[:, None]; am *= db(-3*h)[:, None]
for z in (mu, am): stille(z, S1, .95, .25, .04); stille(z, S3, .62, .2, .03)
# Schrecke: je mindestens drei Klaenge, der letzte ist der staerkste
schlag(sch, S1, [k('schreck_schlag_2'), k('110-etagenklingel'), k('geigen_reissen_2'), k('110-etagenklingel')], [.5, .50, .22, .50]); leg(sch, S1, hall(k('110-etagenklingel'), 1.2, 5000, .25), 1)
schlag(sch, S3, [k('schreck_schlag_1'), k('110-summen_hals'), k('geigen_reissen_1'), k('schrei_verzerrt_2'), k('knochen_brechen_2')], [.75, .85, .50, .62, .45])
schlag(sch, S4, [k('schreck_schlag_1'), teil(ke, 2.0, 2.72, .2), k('geigen_reissen_1'), k('schrei_verzerrt_1'), k('knochen_brechen_1'), hieb, k('effekt-holz_treffer'), k('geigen_reissen_2')], [1.1, 1.35, 1.0, 1.05, .9, 1.1, .8, .8])
sch[int((a('nachbarin1') - .25)*SR):int((E1[19])*SR)] *= np.interp(np.arange(int(E1[19]*SR) - int((a('nachbarin1') - .25)*SR)), [0, .25*SR], [1, .12])[:, None]; sch[int(E1[19]*SR):] = 0   # danach ist die Stimme klar
ZIEL = {S1: .72, S3: .80, S4: 1.}; EN = {S1: a('du1') - .15, S3: E1[13], S4: E1[19]}
for t, zi in ZIEL.items():   # Spitzen weich abschneiden und verdichten: lauter auf dem Handy, ohne zu uebersteuern; der letzte ist der staerkste
    i, j = max(0, int((t - .05)*SR)), int(EN[t]*SR); x = np.stack([filt(sch[i:j, c], 48) for c in (0, 1)], 1); h = np.sqrt(np.convolve((x**2).mean(1), np.ones(9600)/9600, 'same').max()); q = np.arange(j - i)/SR - .05; f = np.interp(q, [0, .55, 1.3, 2.6], [0, 0, -6, -11] if t == S1 else [0, 0, -2, -5]); sch[i:j] = np.tanh(x/h*.95)*zi*.5*db(f)[:, None]
m = int((a('nachbarin0') - .3)*SR); sch[m:int(E0[15]*SR)] *= .25
n = int((a('du1') - .15)*SR); sch[n:int(E0[5]*SR)] *= .3
sf.write(B + '/fx.wav', fx, SR, subtype='FLOAT'); sf.write(B + '/stimmen.wav', st, SR, subtype='FLOAT'); sf.write(B + '/teppich.wav', mu + am, SR, subtype='FLOAT'); sf.write(B + '/roh.wav', st*1.0 + fx + am + mu, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT')
json.dump(sorted(EV), open(B + '/ereignisse.json', 'w'), ensure_ascii=False); open(B + '/schreckzeiten.txt', 'w').write(f'{S1:.3f} {S3:.3f} {S4:.3f}\n')
misch(B + '/roh.wav', B + '/schreck.wav', B + '/mix.wav')
# Abstand Stimme zu Teppich
v = [20*np.log10(np.sqrt((st[i:j]**2).mean())/np.sqrt(((mu + am)[i:j]**2).mean())) for i, j in ((int(q['a']*SR), int(q['w'][-1]['b']*SR)) for q in Z.values())]; print('Stimme ueber Musik und Raum: kleinster Abstand %.0f dB (%s), Mitte %.0f dB' % (min(v), list(Z)[int(np.argmin(v))], np.median(v)))
