"""Ton fuer "Die Besichtigung": Stimmen, Geraeusche und Musik nur aus vorhandenen Aufnahmen, nichts wird neu erzeugt (nur Hall, Filter, Blenden, Tonhoehe).
Schritte aus schritte.json (laufpruefe.js), Schluessel, Tuch und Haende genau auf der sichtbaren Beruehrung (Zeiten wie in web/film-besichtigung.js).
python3 ton-besichtigung.py <build> <klang-WAV-Ordner> <musik-WAV-Ordner> <klaenge-OGG-Ordner fuer Schritte> -> roh.wav, fx.wav, ereignisse.json"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from schritte import Schritte; from schreckton import schlag, stille
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(12)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d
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
# ---- Stimmen: leere Altbauwohnung, kurzer heller Raum
st = np.zeros((N, 2)); lade = lambda n: (lambda x: np.pad(x, (0, N - len(x))))(sf.read(f'{B}/spur_{n}.wav')[0][:N]); beide = lambda x: np.stack([x, x], 1)
st += beide(hall(lade('daniel'), .45, 4200, .09)); st += beide(hall(lade('vermieterin'), .45, 4200, .08))
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .60*np.clip(huelle/.06, 0, 1)
st *= np.interp(T, [a('D10', -.1), a('D10'), e('V13'), e('V13', .4)], [1, 10**(-3.6/20), 10**(-3.6/20), 1])[:, None]   # hier sprechen beide leise, damit der Schluss dagegen einschlaegt
# ---- Klangsammlung: Ausschnitt [von, bis], Tempo v (tiefer/hoeher), lauteste 50 ms auf db
KL = {}
def klang(n, von=0, bis=None, db=-24, v=1., ein=.004, aus=.06):
    if n not in KL: KL[n] = sf.read(f'{sys.argv[2]}/{n}.wav')[0]
    x = KL[n][int(von*SR):None if bis is None else int(bis*SR)]
    if v != 1: q = np.arange(0, len(x) - 1, v); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    k = int(.05*SR); m = np.sqrt(max(np.convolve((x**2).mean(1), np.ones(k)/k, 'same').max(), 1e-12)); x = x*(10**(db/20)/m); a_, b_ = int(ein*SR), int(aus*SR); x[:a_] *= np.linspace(0, 1, a_)[:, None]; x[-b_:] *= np.linspace(1, 0, b_)[:, None]; return x
def K_(t, n, von=0, bis=None, db=-24, pan=0, ziel=None, **o):
    x = klang(n, von, bis, db, **o); leg(t, x*np.array([np.sqrt((1 - pan)/2), np.sqrt((1 + pan)/2)])*1.414, 1, 0, ziel)
W = lambda k, wort, d=0: next(q.get('roh', [q['a']])[0] for q in Z[k]['w'] if q['t'].strip('.,!? …') == wort) + d
EREIGNISSE = []
def E_(t, name, n, von, an, bis, db, pan=0, **o):   # Aufnahme von..bis, hoerbarer Anschlag bei an liegt genau auf t
    v = o.get('v', 1.); K_(t - (an - von)/v, n, von, bis, db, pan, **o); EREIGNISSE.append([round(t, 4), name])
nr = [0]
def schlag_(t, g): nr[0] += 1; K_(t, 'schlag_tief', 0, 2.6 if g < .6 else 4.5, -21 + 20*np.log10(g/.5), v=(.92, 1.06, .85, 1.0, .97, 1.12, .89)[nr[0] % 7], aus=1.6)
def schreck_(t, db, v=1.): K_(t - .05, 'schreck', 0, None, db, v=v, aus=.4)
def atem(t, k, db=-34, v=1.0, **o): K_(t, 'atem_mann', *((.35, 2.0), (2.0, 3.6), (5.7, 7.3), (7.3, 9.0))[k], db, 0, v=v, ein=.1, aus=.4, **o)
def tief(t, k, db, v=.72, pan=0):   # Atem des stillen Mannes: dumpf durch Papier
    x = klang('atem_mann', *((.35, 2.0), (2.0, 3.6), (5.7, 7.3), (7.3, 9.0))[k], db, v=v, ein=.15, aus=.5); leg(t, np.stack([hall(lang(filt(x[:, c], 160, 1500), .7), .9, 1500, .5) for c in (0, 1)], 1)*np.array([np.sqrt((1 - pan)/2), np.sqrt((1 + pan)/2)])*1.414)
# ---- Schritte: Daniel Turnschuhe auf Dielen, die Vermieterin mit kleinem Absatz; danach geht sie ausserhalb des Bildes zur Tuer
DW, DS, DN, DE = a('WAND'), a('SCHLOSS'), a('NISCHE'), a('ENDE'); SR_ = Schritte(sys.argv[4]); L = json.load(open(B + '/schritte.json'))
EREIGNISSE += SR_.setze(fx, L, boden={'wohnung': 'holz'}, laut=.055, schuh={'vermieterin': 'absatz'}, naehe=lambda t, w: 1 if w == 'daniel' else .95)
SR_.setze(fx, [[DW + 1.95 + i*.47, 'vermieterin', ('Left', 'Right')[i % 2], 'wohnung', 'gehen'] for i in range(5)], boden='absatz', laut=.04, naehe=lambda t, w: .55 - .08*(t - DW - 1.95), seed=9)
K_(L[2][0] + .20, 'diele_knarrt', .2, .75, -37, .1, v=.9, ein=.12, aus=.2); K_(L[10][0] + .19, 'diele_knarrt', .2, .75, -39, 0, v=1.05, ein=.12, aus=.2); K_(DW + 1.95, 'diele_knarrt', .2, .75, -34, 0, v=.85, ein=.1, aus=.2); K_(DN + 1.5, 'diele_knarrt', .2, .75, -31, 0, v=.8, aus=.2)
# ---- Tuer auf, spaeter leise zu (nicht im Bild), dann der Schluessel: zweimal
E_(.05, 'Klinke', 'klinke_1', 0, .02, .5, -25, -.2, ein=.002); K_(.15, 'turm_tuer_auf', .25, 2.6, -27, 0, v=1.9, ein=.05, aus=.3); schlag_(0, .30)
K_(DW + 4.42, 'tuer_zu', 0, .9, -27, -.2, v=.92, ein=.002, aus=.3); K_(DW + 4.40, 'klinke_1', .3, .7, -34, -.2, aus=.1)
A_, B_, C_, D_, E0 = DS + .55, DS + 1.45, DS + 1.85, DS + 2.75, DS + 3.05   # wie T_A..T_E in web/film-besichtigung.js; Klack = Drehbeginn + .55
K_(DS + .02, 'schluesselbund_2', .55, 1.15, -29, .1, ein=.01, aus=.2)
E_(A_ + .55, 'Schluessel 1', 'schluessel_dreht', .95, 1.10, 1.7, -17, 0, ein=.02, aus=.2); K_(A_ + .56, 'riegel_1', .86, None, -20, 0, v=.85, ein=.002, aus=.1); K_(A_ + .05, 'schluesselbund_4', .1, .75, -31, .1, ein=.05, aus=.2)
E_(C_ + .55, 'Schluessel 2', 'schluessel_dreht', 1.9, 2.0, 2.7, -14, 0, ein=.02, aus=.2, v=.94); K_(C_ + .56, 'riegel_2', 1.04, None, -17, 0, v=.80, ein=.002, aus=.1); schlag_(C_ + .56, .55); K_(B_ + .18, 'schluesselbund_1', .85, 1.35, -32, .1, ein=.02, aus=.2)
K_(E0 + .05, 'schluesselbund_1', 1.0, 1.55, -25, .2, ein=.02, aus=.2); K_(a('D10', -.05), 'schluesselbund_4', 1.7, 2.35, -32, 0, ein=.05, aus=.3); K_(a('V13', -.45), 'schluesselbund_2', 2.0, 2.7, -27, 0, ein=.02, aus=.25); K_(e('V13', -.35), 'schluesselbund_3', 2.2, 2.8, -36, 0, ein=.05, aus=.25)
# ---- Der stille Mann: Stoff beim Kopfschuetteln, Papier spannt sich, Atem durch Papier
schlag_(a('MANN', -.03), .42); tief(a('MANN', .5), 0, -31); K_(a('MANN', .55), 'stoff', .2, 1.7, -36, .1, v=.8, ein=.2, aus=.4)
schlag_(a('SCHUETTELT', -.02), .50); K_(a('SCHUETTELT', .25), 'stoff', .2, 2.0, -32, .1, v=.9, ein=.2, aus=.4); K_(a('SCHUETTELT', .30), 'papier', 0, .75, -34, 0, v=.75, ein=.05, aus=.2); tief(a('SCHUETTELT', .7), 1, -28)
schlag_(a('SCHEIBE', .15), .40); tief(a('SCHEIBE', 1.6), 2, -31)
HS = a('HEFTIG', .82)   # erst steht er still, dann reisst es den Kopf herum
for i in range(5): K_(a('HEFTIG', .90 + i*.323), 'stoff', (.0, .5, 1.1)[i % 3], (.0, .5, 1.1)[i % 3] + .26, -25, (-.25, .25)[i % 2], v=1.15, ein=.03, aus=.12); K_(a('HEFTIG', .90 + i*.323), 'papier', 0, .28, -29, (-.25, .25)[i % 2], v=.95 + .1*(i % 2), ein=.02, aus=.1)
tief(a('HEFTIG', .12), 0, -37, .85); tief(a('HEFTIG', 1.7), 3, -24, .9)
schlag_(a('STAUB', .0), .36); schlag_(a('STAUB', 1.75), .55); tief(a('STAUB', 1.9), 1, -32)
schlag_(a('V7', -.1), .32); schlag_(a('V10', -.05), .50)
schlag_(a('NAH', -.03), .62); tief(a('NAH', .3), 3, -23, .7); K_(a('NAH', .2), 'stromausfall_1', .08, .30, -36, .2, v=1.4, aus=.1); K_(a('NAH', .5), 'papier', 0, .8, -30, 0, v=.7, ein=.05, aus=.2); K_(a('NAH', .5), 'fluestern_3', 5.8, 7.6, -34, 0, v=.75, ein=.4, aus=.4)
schlag_(W('V12', 'nie', -.03), .62)
# ---- Wand und Nische
schlag_(DW, .34); tief(DW + 2.75, 2, -27, .62, -.1); K_(DW + 2.9, 'papier', 0, .8, -31, -.1, v=.6, ein=.1, aus=.3); K_(DW + 2.7, 'kratzen_1', .5, 1.7, -39, -.1, v=.5, ein=.2, aus=.4); atem(DW + 2.3, 1, -33, 1.2)
VF = DN + 1.15; K_(VF - .02, 'vorhang_2', 1.0, 1.85, -21, 0, v=1.15, ein=.05, aus=.15); E_(VF + .56, 'Tuch faellt', 'koerper_faellt_2', .17, .228, .6, -20, 0, v=.8, ein=.01, aus=.25)
schlag_(VF + .62, .30); schlag_(DN + 2.35, .40); K_(DN + 2.3, 'erschrecken_1', .66, 1.1, -31, 0, v=1.0, ein=.02, aus=.2); atem(DN + 2.9, 0, -30, 1.3); K_(DN + 1.9, 'spannung_steigt', 2.6, 5.3, -29, 0, ein=.9, aus=.10)
# ---- Schluss: Haende auf den Schultern, das Papier vor dem Mund reisst
tief(DE + .10, 3, -21, .75, .2); K_(DE + .25, 'stoff', .9, 1.7, -28, .2, ein=.1, aus=.2); E_(DE + 1.05, 'Haende auf Schultern', 'koerper_faellt_2', .17, .255, .6, -13, 0, v=1.05, ein=.01, aus=.2)
K_(DE + .95, 'stromausfall_1', .08, .40, -36, 0, v=1.3, aus=.1); E1 = DE + 1.128; K_(E1 + .02, 'papier', 0, .7, -27, .2, v=.62, ein=.01, aus=.25);   # nasses Knistern unter dem Schlag
K_(DE + 1.18, 'erschrecken_3', .76, 1.4, -27, 0, ein=.01, aus=.2)
T_R, T_P = DE + 2.30, DE + 2.72   # wie in web/film-besichtigung.js: Kopf ruckt, Papier platzt
K_(T_R + .01, 'knochen_brechen_1', .42, 1.05, -27, .1, ein=.01, aus=.2); tief(DE + 1.85, 1, -36, .7, .1)   # nur das Knacken des Ruckes und ein Atemzug in der Stille
K_(e('ENDE', .35), 'schluesselbund_1', 1.0, 1.5, -28, .1, ein=.02, aus=.3); K_(e('ENDE', 1.05), 'schluessel_dreht', .95, 1.6, -26, 0, v=.9, ein=.02, aus=.3)
hz = np.zeros((N, 2))   # Herzschlag eigene Spur: gehoert zu keiner sichtbaren Bewegung
def herz(v, b, s0, s1, g0, g1):
    t, k = v, 0
    while t < b - .2: q = (t - v)/(b - v); c = (0, 2.74, 5.62)[k % 3]; g = 20*np.log10((g0 + (g1 - g0)*q)/.4) - 25; K_(t, 'herzschlag', c, c + .26, g, aus=.08, ziel=hz); K_(t + .20, 'herzschlag', c + .30, c + .75, g - 3, aus=.15, ziel=hz); t += s0 + (s1 - s0)*q; k += 1
herz(a('D9'), DW + 2.4, .95, .80, .14, .30); herz(DS + .2, a('D10'), .78, .68, .22, .38); herz(DN + .17, DE + .2, .62, .40, .22, .66)
# ---- Musik: nur Stuecke des Nutzers (n9 = Sound From Below, n3 = Doppelgaenger, n8 = Rising Horror)
def stueck(t0, t1, name, ab, db, ein=2., aus=2.):
    """Musik von t0 bis t1 ab Sekunde ab, Lautheit geglaettet und auf db (Mittel) gesetzt"""
    x = sf.read(f'{sys.argv[3]}/{name}.wav', start=int(ab*SR), frames=int((t1 - t0)*SR))[0]; assert len(x) >= int((t1 - t0)*SR) - 1, (name, ab, t1 - t0); x = np.stack([filt(x[:, c], 40, 5500) for c in (0, 1)], 1)
    h = np.sqrt(glatt((x**2).mean(1), 3000).clip(1e-9)); x *= ((h/np.median(h))**-.65)[:, None]; x *= 10**(db/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; leg(t0, x, 1, 0, mus)
for q in [(.3, a('MANN', -.03), 'n9', 6, -38, 1.5, .1), (a('MANN'), a('SCHEIBE', .1), 'n3', 250, -36, 1.0, .4), (a('SCHEIBE', .15), a('HEFTIG', -.05), 'n3', 300, -35, .8, .05), (a('HEFTIG', .84), a('D5', -.05), 'n8', 98, -30, .05, .05), (a('D6'), a('STAUB', .05), 'n9', 40, -37, 1.0, .2),
          (a('STAUB', .1), a('V7', -.2), 'n8', 84, -34, .5, .2), (a('V7', -.1), a('NAH', -.05), 'n3', 320, -37, .8, .1), (a('NAH'), W('V12', 'nie', -.05), 'n9', 70, -35, .5, .1), (DW + .2, DW + 2.5, 'n8', 60, -33, .6, .05), (DW + 2.6, DS + 2.65, 'n9', 96, -34, .8, .1), (a('D10'), DN + 1.6, 'n3', 360, -35, .8, .05), (DN + 2.35, DE + .1, 'n8', 104, -29, .4, .1), (T_P + .05, e('ENDE', -.03), 'n8', 112, -26, .03, .03)]: stueck(*q)
def spannung(t0, n, von, dauer, db0, db1, ein, aus):   # Brummen, Herzschlag, schiefe Geigen: leise unter allem, zum Schreck hin dichter
    x = klang(n, von, von + dauer, -20, ein=ein, aus=aus); x = x*(10**(np.linspace(db0 + 20, db1 + 20, len(x))/20))[:, None]; leg(t0, x, 1, 0, mus)
WS = DW + 2.55
spannung(.3, 'spannung_teppich_2', 0, 27.5, -41, -36, 3, 3); spannung(24.5, 'spannung_teppich_1', 0, 21, -37, -34, 3, 3); spannung(42.5, 'spannung_teppich_2', 2, WS - 1.0 - 42.5, -36, -31, 3, .3); spannung(WS + 1.2, 'spannung_teppich_1', 2, DE + .2 - WS - 1.2, -34, -28, 1.5, .2)
spannung(a('D3'), 'herz_schneller_2', 0, 10, -40, -36, 2, 2); spannung(WS - 11.5, 'herz_schneller_1', 3, 10.4, -38, -31, 2, .2); spannung(WS - 1.15 - 8.0, 'geigen_steigen_1', 0, 8.0, -46, -29, .1, .08)
spannung(DE + .12 - 9.0, 'geigen_steigen_2', 0, 9.0, -42, -25, .1, .06); spannung(a('SCHEIBE'), 'geigen_steigen_1', 1.5, 5.1, -46, -36, 1, .1)
x = klang('klavier_ton', 0, 2.2, -29, v=.60, ein=.002, aus=1.0); leg(e('ENDE', .3), x, 1, 0, mus)
# ---- Zwei Schreckmomente: eigene Spur, davor fast still. Kein Schlag dort, wo unmittelbar vorher gesprochen wird
kl = lambda n, von=0, bis=None: (lambda x: x[int(von*SR):None if bis is None else int(bis*SR)])(sf.read(f'{sys.argv[2]}/{n}.wav')[0])
s0_, s1_, s3_, s2_ = (np.zeros((N, 2)) for _ in range(4))
schlag(s0_, HS, [kl('schreck_schlag_2'), kl('geigen_reissen_1'), kl('knochen_brechen_2'), kl('schrei_verzerrt_1')], [.5, .8, .7, .5]); s0_ *= np.interp(T, [HS + .9, HS + 1.75], [1, 0])[:, None]   # klingt vor Daniels Satz aus
schlag(s3_, E1, [kl('schreck_schlag_2'), kl('geigen_reissen_2'), kl('schrei_verzerrt_2'), kl('knochen_brechen_1')], [.7, 1., .9, .7]); s3_ *= np.interp(T, [E1 + .22, E1 + .72], [1, 0])[:, None]
schlag(s1_, WS, [kl('schreck_schlag_2'), kl('geigen_reissen_2'), kl('schrei_verzerrt_2'), kl('knochen_brechen_2')], [.55, .80, .80, .6]); s1_ *= np.interp(T, [WS + 1.3, WS + 2.7], [1, 0])[:, None]
schlag(s2_, T_P, [kl('schreck_schlag_1'), kl('schrei_verzerrt_1'), kl('geigen_reissen_1'), kl('knochen_brechen_1', 1.7), kl('turm_reissen_brennen', .25, .9)], [.75, 1.25, 1.6, 1.0, 1.0])
for d_, n_, g_ in ((.62, 'turm_schrei', .8),): x = kl(n_, .2, 2.4); x = x/np.sqrt((x**2).mean())*.09*g_; q = np.arange(0, len(x) - 1, .55); x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); x[:4800] *= np.linspace(0, 1, 4800)[:, None]; leg(T_P + d_, x, 1, 0, s2_)
s2_ *= np.interp(T, [e('ENDE', -.05), e('ENDE', -.015)], [1, 0])[:, None]; satt = lambda x, k, g: np.stack([filt(np.tanh(x[:, c]*k/np.sqrt((x[int(np.argmax(np.abs(x).max(1))) - 9600:][:24000]**2).mean())), 32) for c in (0, 1)], 1)*g   # uebersteuert und dicht: laut auch auf dem Handy
SCH = satt(s0_, 1.6, .74) + satt(s1_, 1.5, .74) + satt(s3_, 2.2, .54) + satt(s2_, 5., 1.)   # mit dem Schwarz reisst alles ab
stille(mus, HS, .80, .1); stille(hz, HS, .80, .1); stille(mus, E1, .95, .15); stille(hz, E1, .95, .15); stille(fx, DE + .98, .80, .15, .16); stille(mus, WS, .95, .2); stille(fx, WS, .72, .12, .30); stille(hz, WS, .95, .2); stille(hz, T_P, 1.15, .15); stille(mus, T_P, 1.15, .15); g_ = np.interp(T, [T_R - .75, T_R - .5, T_R - .03, T_R], [1, .10, .10, 1]); fx *= g_[:, None]; g_ = np.interp(T, [T_R + .22, T_R + .30, T_P - .02, T_P], [1, .12, .12, 1]); fx *= g_[:, None]
sf.write(B + '/schreck.wav', np.stack([filt(SCH[:, c], 28) for c in (0, 1)], 1), SR, subtype='FLOAT'); json.dump([[round(HS, 4), 'Kopf reisst herum'], [round(E1, 4), 'Papierkopf'], [round(WS, 4), 'Beule in der Wand'], [round(T_P, 4), 'Papier platzt']], open(B + '/schreck.json', 'w'))
# ---- Mischung: je Satz Musik 22 dB und Geraeusche 13 dB unter die Stimme, Anfang ruhig eingeblendet
q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sb = lambda x: filt(filt(x.mean(1), 300), None, 4000); s1 = sb(st*.95); SATZ = [(k, z) for k, z in Z.items() if z.get('w')]; stueck_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
def senke(x, ziel, tief):
    s2 = sb(x); g = np.ones(N)
    for k, z in SATZ: f = min(0, q(stueck_(s1, z)) - q(stueck_(s2, z)) - ziel); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, 10**(max(f, -tief)/20), 10**(max(f, -tief)/20), 1]))
    x *= g[:, None]
grund = mus*(.55 + .45*duck[:, None]) ; sf.write(B + '/fx.wav', fx, SR, subtype='FLOAT'); fx += hz; json.dump(sorted(EREIGNISSE), open(B + '/ereignisse.json', 'w')); fx *= (.55 + .45*duck[:, None]); laut = np.mean([q(stueck_(s1, z)) for _, z in SATZ]); hg = 10*np.log10(glatt(sb(grund)**2, 400).clip(1e-12)); grund *= glatt(10**(np.minimum(0, laut - np.interp(T, [40, WS, DN, DE], [17, 14, 13, 10]) - hg)/20), 150)[:, None]   # auch in Pausen nie naeher als rund 15 dB
senke(grund, 23, 16); senke(fx, 13, 8)
m = st*.95 + grund + fx; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
frei = np.ones(N, bool)
for k, z in SATZ: frei[max(0, int((z['a'] - .1)*SR)):int((z['b'] + .3)*SR)] = False
s2, s3 = sb(grund), sb(fx); laut = np.mean([q(stueck_(s1, z)) for _, z in SATZ]); B1 = SR//2; pa = [q(s2[i:i+B1]) for i in range(0, N - B1, B1) if frei[i:i+B1].all()]
print('Musik unter Stimme, je Satz:', ' '.join(f'{k}:{q(stueck_(s1, z)) - q(stueck_(s2, z)):.0f}' for k, z in SATZ)); print('Geraeusche unter Stimme:', ' '.join(f'{k}:{q(stueck_(s1, z)) - q(stueck_(s3, z)):.0f}' for k, z in SATZ)); print('Pausen: Musik mindestens %.0f dB unter der Stimme' % (laut - max(pa)))

# ---- Endmischung wie schreckton.misch, nur liegt alles ausser den Schlaegen 1,8 dB tiefer (-18,8 statt -17), damit vier Schlaege hintereinander noch steigern koennen
if len(sys.argv) > 5:
    import schreckton as q_, subprocess as sp; K = 'acompressor=threshold=-18dB:ratio=2:attack=12:release=200,'; I, _ = q_.lufs(B + '/roh.wav', K); t_ = sys.argv[5] + '.tmp.wav'
    sp.run(['ffmpeg', '-v', 'error', '-y', '-i', B + '/roh.wav', '-af', f'{K}volume={-18.8 - I:.2f}dB', '-ar', str(SR), '-c:a', 'pcm_f32le', t_], check=True); x, y = q_.lies(t_), q_.lies(B + '/schreck.wav'); n = min(len(x), len(y)); y = y[:n]*10**((-2.5 - q_.moment(y).max())/20)
    sf.write(t_, x[:n] + y, SR, subtype='FLOAT'); sp.run(['ffmpeg', '-v', 'error', '-y', '-i', t_, '-af', 'lowpass=f=16500,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=false', '-ar', str(SR), sys.argv[5]], check=True); os.remove(t_); print('fertig: %.1f LUFS, Spitze %.1f dB' % q_.lufs(sys.argv[5]))
