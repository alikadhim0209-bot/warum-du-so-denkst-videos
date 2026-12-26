"""Ton fuer "Kamera neun": Stimmen im richtigen Raum, echte Aufnahmen, Musik des Nutzers. Alle Klaenge aus klaenge/ oder klaenge-nutzer/ (privates Repo), nichts wird selbst erzeugt; nur Schnitt, Filter, Tonhoehe, Hall, Blenden.
python3 film/ton-nachtwache.py <build>  ->  roh.wav, effekte.wav (ohne Stimme und Musik), ereignisse.json (fuer film/tonpruefe.py)"""
import json, os, re, sys, numpy as np, soundfile as sf
from scipy.signal import oaconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from schritte import Schritte, treffer, lade, filt, SR
from atem import atme
from schreckton import schlag, stille
B = sys.argv[1]; KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge'); ND = KD + '-nutzer'
P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); DAUER = P['dauer']; N = int(DAUER*SR); F4 = np.float32
def D(s):
    """Zeit wie in der Regie: 'E34#3+.5', 'E3e', 'KLOPF-.1'"""
    if not isinstance(s, str): return float(s)
    k, e, i, d = re.match(r'([A-Z]+\d*)(e?)(?:#(\d+))?([+-][\d.]+)?$', s).groups(); z = Z[k]; return (z['b'] if e else z['w'][int(i)]['a'] if i else z['a']) + float(d or 0)
wo = lambda t: next((q[1] for q in reversed(SZ) if q[0] <= t + .01), 'wr')
RAUM = {'wr': (.55, 4200, .10), 'vf': (1.7, 3600, .20), 'sk': (.35, 2600, .10), 'halle': (2.4, 3200, .42), 'nah': (.4, 5000, .06), 'gross': (1.1, 3600, .20)}; _r = {}
def hall(x, ort, nass=1.):
    d, hell, w = RAUM[ort]; y = np.zeros((len(x) + int(d*SR), 2)); y[:len(x)] += x[:, None] if x.ndim == 1 else x
    for s in (0, 1):
        if (ort, s) not in _r: g = np.random.default_rng(len(_r) + 5); z = np.arange(int(d*SR))/SR; h = filt(g.standard_normal(len(z))*np.exp(-z*6.9/d), 170, hell); h[:int(.008*SR)] = 0; _r[ort, s] = h/np.sqrt((h**2).sum())
        q = oaconvolve(x if x.ndim == 1 else x[:, s], _r[ort, s])*w*nass; y[:len(q), s] += q[:len(y)]
    return y
def raute(x, ein=.004, aus=.05):
    x = np.array(x, float); a, b = min(int(ein*SR), len(x)//2), min(int(aus*SR), len(x)//2); w = lambda n: np.linspace(0, 1, n) if x.ndim == 1 else np.linspace(0, 1, n)[:, None]
    if a: x[:a] *= w(a)
    if b: x[-b:] *= w(b)[::-1]
    return x
_k = {}
def K(name, von=0, bis=None, lo=None, hi=None, ein=.004, aus=.06, tempo=1.):
    """Aufnahme, Ausschnitt in Sekunden, Spitze 1"""
    if name not in _k: _k[name] = lade(f'{KD}/{name}.ogg')
    x = _k[name][int(von*SR):None if bis is None else int(bis*SR)]
    if tempo != 1: x = np.interp(np.arange(0, len(x) - 1, tempo), np.arange(len(x)), x)
    x = raute(filt(x, lo, hi) if lo or hi else x, ein, aus); return x/max(1e-6, np.abs(x).max())
fx = np.zeros((N, 2)); E = []
def leg(ziel, t, y, g=1.): i = int(t*SR); a = max(0, -i); i = max(0, i); y = y[a:a + max(0, N - i)]; ziel[i:i + len(y)] += y*g
def G(t, name, x, laut, pan=0., ort=None, nass=1., bild=True):
    """Geraeusch genau auf die Bewegung (hoerbarer Anschlag auf t); bild=True kommt in die Pruefliste"""
    t = D(t); lok = np.zeros((len(x) + SR//2, 2)); treffer(lok, .25, x, laut, pan); leg(fx, t - .25, hall(lok, ort or wo(t), nass))
    if bild: E.append([round(t, 4), name])
def weichG(t, x, laut, pan=0., ort=None): leg(fx, D(t), hall(np.stack([x*(1 - pan), x*(1 + pan)], 1)*laut, ort or wo(D(t)), .6))   # Flaeche ohne Anschlag
STOFF = [(.08, .60), (1.17, 1.44), (1.50, 1.92), (1.95, 2.30), (2.31, 2.75)]; sn = [0]
def stoff(tempo=1., hi=None): a, b = STOFF[sn[0] % 5]; sn[0] += 1; return K('stoff', a, b, lo=120, hi=hi, aus=.12, tempo=tempo)
tropf = lambda i, tempo=1.: K('wassertropfen_2', [.36, 2.25, 4.15, 6.06, 8.0][i % 5], [.36, 2.25, 4.15, 6.06, 8.0][i % 5] + .16, lo=150, hi=3200, aus=.09, tempo=tempo)
# ---------------------------------------------------------------- Stimmen
PAN = dict(radke=.08, toni=-.06, neuer=-.10); st = np.zeros((N, 2)); fahrt = lade(KD + '/aufzug_fahrt_1.ogg'); fahrt /= np.sqrt((fahrt**2).mean())
tele = lambda x: np.tanh(filt(filt(x, 420), None, 3000)*2.6)/1.9
laut_sprecher = lambda x: np.tanh(filt(filt(x, 330), None, 4200)*1.7)/1.5
for k, z in Z.items():
    if not z.get('w'): continue
    n = z['wer']; x = lade(f'{B}/spur_{n}.wav') if n not in _k else _k[n]; _k[n] = x; s = raute(x[int((z['a'] - .05)*SR):int((z['b'] + .08)*SR)], .008, .04)
    ort = wo((z['a'] + z['b'])/2); nass = 1.
    if n == 'erz': ort, nass = 'nah', .35
    elif n == 'hanne': ort, nass = 'nah', 1.8; s = filt(s, 140, 9000)
    elif n == 'funk': s = tele(s); ort, nass = 'wr', .5
    elif n in ('durchsage', 'ansage'): s = laut_sprecher(s); ort = 'halle'
    elif k in ('R12', 'R13'): ort, nass = 'gross', 1.2
    p = PAN.get(n, 0); y = np.stack([s*(1 - p), s*(1 + p)], 1); leg(st, z['a'] - .05, hall(y, ort, nass), {'T10': .78, 'T21': .72, 'E10': .94, 'E23': .94, 'E25': .96}.get(k, 1.))   # zwei einzelne laute Ausrufe kurz vor einem Schreck etwas zurueck
# Bild 11: hinter dem Funkfilter ganz kurz dieselbe Rolltreppe
x = raute(tele(fahrt[8*SR:int(9.5*SR)]*.12), .25, .4); weichG('F8e-1.1', x, .16, 0, 'wr')
# ---------------------------------------------------------------- Schritte, Atem
L = [q for q in json.load(open(B + '/schritte.json')) if q[1] != 'radke']   # Radke macht keine Schritte, nur sein Saum schleift
S = Schritte(KD); tmp = np.zeros((N, 2)); auf = D('STEIG'); E += S.setze(tmp, [q for q in L if q[0] < auf + .1 or q[0] > auf + 2], boden={'wr': 'stein', 'vf': 'stein', 'sk': 'stein'}, laut=.115, seed=9)
nurst = [q for q in L if auf + .1 <= q[0] <= auf + 2]
if nurst: E += S.setze(tmp, nurst, boden='metall', laut=.075)
for a, b, o in [(0, D('E2'), 'wr'), (D('E2'), D('E3'), 'vf'), (D('E3'), D('LAUF'), 'wr'), (D('LAUF'), D('TUERZU'), 'vf'), (D('TUERZU'), D('RENN'), 'wr'), (D('RENN'), DAUER, 'vf')]: i, j = int(a*SR), int(b*SR); leg(fx, a, hall(tmp[i:j], o))
A = [q for q in json.load(open(B + '/atem.json')) if q[1] - q[0] < .7]; tmp = np.zeros((N, 2)); E_atem = atme(tmp, A, 'frau', .045, ordner=KD); leg(fx, 0, tmp)
SCHLURF = [(.70, 1.30), (1.42, 2.0), (2.18, 2.75), (2.90, 3.5)]
for i, t in enumerate(['R4-.46', 'R4-.14', 'GEHT+.36', 'GEHT+.80']): a, b = SCHLURF[i % 4]; G(t, 'Radkes Saum schleift', K('station4_schlurfen', a, b, 90, 1700, aus=.2, tempo=.86), .045, .15, bild=False)
for i, t in enumerate(['KOMMT+.24', 'KOMMT+.70', 'KOMMT+1.11', 'KOMMT+1.57']): a, b = SCHLURF[i % 4]; G(t, 'Radkes Saum auf der Stufe', K('station4_schlurfen', a, b, 90, 1900, aus=.2, tempo=.82), .10, .1, bild=False)
# ---------------------------------------------------------------- Handlungen
for t in ('E0+.55', 'E0+1.1', 'E0+1.62', 'E0+2.15', 'E0+2.67', 'E0+3.2'): G(t, 'Aermel winkt', stoff(.9), .035, .3, bild=False)
G('EINGANG+1.55', 'Klinke', K('klinke_1', 0, .4), .16, -.25, 'wr'); G('EINGANG+1.72', 'Tuer geht auf', K('tuer_knarrt', 0, 1.0, tempo=1.25, aus=.3), .05, -.25, 'wr', bild=False); G('R0+2.4', 'Tuer faellt zu', K('tuer_zu', .3, .95), .22, -.3)
G('R1#4+.05', 'Jacke wird hochgehalten', stoff(), .09, .1, bild=False); G('JACKEAN+.12', 'Arm in den Aermel', stoff(), .13, 0, bild=False); G('JACKEAN+.95', 'Jacke sitzt auf den Schultern', stoff(.92), .12, 0, bild=False)
for i, d in enumerate((.06, .37, .69, .98)): G(f'FLACKER+{d}', 'Bildschirm flackert', K('funk_4', .74, .95, 900, 6000, aus=.05, tempo=1.1 + .1*i), .035, .2, bild=False)
G('GRIFF+.12', 'Hand in die Tasche', stoff(1.1), .11, .1, bild=False); G('E5-.15', 'Zettel kommt heraus', K('papier', .15, .95, aus=.2), .10, .1, bild=False)
G('T9-.22', 'Funktaste', K('funk_1', .6, .9), .10, .1); G('T9e+.18', 'Funktaste los', K('funk_3', .72, 1.0), .08, .1)
G('FUNKSTILL+.85', 'Knacken im Schrank', K('diele_knarrt', .86, 1.25, tempo=.9), .30, -.2); G('FUNKSTILL+1.12', 'Stuhl dreht sich', K('stuhl_2', .5, .95, 80, 1800, aus=.15), .045, 0, bild=False)
G('E11-.04', 'Klinke', K('klinke_1', .075, .4), .15, -.25, 'wr'); G('E11+.02', 'Tuer geht auf', K('tuer_knarrt', 0, 1.0, tempo=1.25, aus=.3), .05, -.25, 'wr', bild=False); G('E11+2.45', 'Tuer faellt zu', K('tuer_zu', .3, .95), .09, -.3, bild=False)
for i in range(5):   # leerer Buegel schaukelt: Holz an Metallstange, an jedem Umkehrpunkt
    s = (np.pi/2 + np.pi*np.ceil(((D('E12') - D('E11') - 1)*4.3 - np.pi/2)/np.pi) + i*np.pi*1)/4.3 + D('E11') + 1; G(s, 'Buegel schaukelt', K('turm_eisen_knarrt', 1.0 + .12*(i % 3), 1.0 + .12*(i % 3) + .22, 500, 5200, aus=.1, tempo=1.75), .075*.9**i, .2*(-1)**i, 'wr', bild=False)
for k in ('T11', 'T12', 'T14', 'T16', 'T17', 'T20'): G(k + '-.16', 'Funktaste', K('funk_1', .6, .9), .055, .1, bild=False)
for i, k in enumerate(('F0', 'F1', 'F2', 'F3', 'F4', 'F6', 'F7', 'F8')): G(k + '-.14', 'Funk knackt', K('funk_%d' % (1 + i % 4), [.6, .98, .72, .73][i % 4], [.9, 1.2, 1.0, .98][i % 4]), .075, 0, 'wr', bild=False)
G('SCHLUESSEL+.12', 'Schluesselbund', K('schluesselbund_1', .95, 1.6, aus=.2), .06, -.1, bild=False)
schl = lambda: K('schluessel_dreht', 1.98, 2.5, aus=.15); G('SCHLUESSEL+.85', 'Schluessel dreht', schl(), .22, -.1)
G('E15+.60', 'roter Aermel hebt sich', stoff(.8), .08, .1, bild=False)
z = D('E15') - .05
for i in range(3, 20):
    t = z + i*np.pi/6.4
    if D('WINKT') - .1 < t < D('T14') - .1: G(t, 'roter Aermel winkt', stoff(1.05), .07, .15*(-1)**i, bild=False)
    t = z + (i*2 + 18)*np.pi/11
    if D('WINKT2') < t < D('GONG') - .15: G(t, 'roter Aermel winkt schnell', stoff(1.3), .085, .15*(-1)**i, bild=False)
def gong(t, laut, schief=0.):
    for i, q in enumerate((1., .84, .667)): x = K('aufzug_ding_4', 0, 1.02, 250, 5200, aus=.45, tempo=q*(1 - schief*[.0, .045, .09][i])); leg(fx, D(t) + i*.62, hall(np.stack([x, x], 1)*laut, 'halle', 1.1))
gong('GONG+.10', .26); gong('GONG2+.02', .22, .4); gong('GONG3+.02', .42, .8); gong('UHR512+.62', .20, 1.)
G('E17#4', 'Zerren am Stoff', stoff(.95), .10, 0, bild=False)
for i in range(6):
    if (z := D('E17') + .30 + .85*i) < D('KNOPF') - .2: G(z - .10, 'zieht am Knopf, Stoff spannt', stoff(1.15), .075, 0, bild=False)
for i in range(3): G(D('KNOPF') + .12 + i*.349*2 - (i == 2)*.35, 'Zug am Knopf', stoff(1.15), .11, 0, bild=False)
ruck = lambda n, a, b, q=1.: K('aufzug_ruck_%d' % n, a, b, 60, 4500, aus=.3, tempo=q)
G('TREPPE+.06', 'Rolltreppe springt an', ruck(1, 2.40, 3.2), .30, .1, 'vf')
def rollt(t0, t1, laut, ein=.3, aus=.7, ort='vf'): x = raute(filt(fahrt[3*SR:3*SR + int((D(t1) - D(t0))*SR)], 70, 2600), ein, aus); weichG(t0, x, laut, 0, ort)
rollt('TREPPE+.15', 'TREPPE+2.6', .020); rollt('E20-.1', 'E20+2.4', .024, .2, 1.2); rollt('E36-.05', 'E36+2.6', .024, .2, 1.4); rollt('STEIG+.1', 'STEIG+2.0', .022, .3, 1.2)
G('E19+.33', 'Schluessel dreht', schl(), .22, -.1); G('LAUF-.08', 'Tuer auf', K('klinke_2', .22, .8), .24, 0, 'vf')
SO = S.sorte('absatz'); rs = np.random.default_rng(4)
for t, pan, nah in json.load(open(B + '/schuhe.json')): G(t, 'leerer Schuh tritt auf', SO[int(rs.integers(len(SO)))], .8*nah, pan, 'vf', 1.2, bild=nah > .9)
G('E22#8+.04', 'Stoff raschelt hinter ihr', stoff(.75), .24, .5, 'vf'); G('E22#8+.62', 'Stoff raschelt noch einmal', stoff(.8), .13, .5, 'vf', bild=False)
G('DREHT+.10', 'Mantel dreht sich', K('vorhang_1', .25, 1.2, 60, 1500, aus=.35, tempo=.62), .17, .2, 'vf', bild=False); G('DREHT+.80', 'Schuhspitzen drehen sich', K('schritt_schleifend_1', .80, 1.6, 150, 3500, aus=.2, tempo=1.15), .10, 0, 'vf', bild=False)
G('TUERZU+.38', 'Tuer knallt zu', K('stahltuer_1', 0, 1.6, aus=.5), .62, -.1); G('TUERZU+1.40', 'Schluessel dreht', schl(), .26, -.1); G('T20-.5', 'greift zum Funkgeraet', stoff(1.2), .07, .1, bild=False)
KL = lambda n: K('lichtschalter_2', 0, .2, tempo=[1, 1.06, .97, 1.03][n])
for n, t in enumerate(('KLICK+.45', 'KLICK2+.35', 'KLICK2+1.05', 'KLICK2+1.75')): G(t, 'Lampenschalter', KL(n), .34, .1)
for i, d in enumerate((.15, .55, .95)): G(f'STREICH+{d}', 'streicht ueber die Lamellen', K('vorhang_3', .68 + .3*i, 1.28 + .3*i, 200, 3800, aus=.2, tempo=.8), .13, .3 - .3*i, bild=False)
faust = lambda i: K('faust_tuer_1', [0, .96, 1.20][i], [.22, 1.18, 1.42][i], 40, 900, aus=.12, tempo=.8)
for i, d in enumerate((.14, .54, .94)): G(f'POCH+{d}', 'dumpfer Schlag von innen', faust(i), .42, 0, 'wr', 1.6)
G('E28-.1', 'Aermel schiebt sich durch', stoff(.6, 3000), .10, 0, bild=False); G('E28+.7', 'Aermel schiebt sich weiter', stoff(.6, 3000), .10, 0, bild=False)
G('E29#6+.06', 'Papier loest sich', K('papier', .3, .75, 500, None, aus=.15), .05, 0, bild=False); G('E29#6+2.0', 'Papier landet', K('papier', 3.05, 3.3, 300, None, aus=.1), .22, .1)
klopf = lambda i: K('klopfen', [0, .60, 1.24][i], [.25, .85, 1.5][i], aus=.08)
for i, d in enumerate((.04, .36, .68)): G(f'KLOPF+{d}', 'hoefliches Klopfen', klopf(i), .26, -.4)
G('KLOPF+.60', 'Aermel faehrt zurueck', stoff(1.3), .10, .3, bild=False)
G('AUFSCH+.70', 'Schluessel dreht', schl(), .24, -.1); G('AUFSCH+1.42', 'Tuer', K('klinke_2', .22, .8), .16, -.2, bild=False)
G('STUHL+.10', 'Stuhl rueckt', K('stuhl_ruecken_1', .66, 1.1, aus=.15), .22, .1); G('HOCKE-.05', 'geht in die Hocke', stoff(), .08, 0, bild=False); G('E31#7-.02', 'Papier an Papier', K('papier', 1.2, 1.9, aus=.2), .07, 0, bild=False)
G('R11e-.1', 'Hand auf den Zettel', K('papier', 2.0, 2.5, aus=.15), .09, 0, bild=False)
n = 0
for r in range(4):   # nasses Blinzeln der Knoepfe: genau wenn sich das Knopfauge schliesst
    for i in range(5):
        t = D('KNOEPFE') + (np.pi/2 - .3 + .55*i + 2*np.pi*r)/3.4
        if t < D('E34') - .1: n += 1; G(t, f'Knopf {i + 1} blinzelt nass', tropf(n, .62 + .03*i), (.17 if r < 1 else .085), -.12 + .06*i, 'nah', bild=r < 1)
G('E34#3+.10', 'schwerer Stoff klafft auf', K('vorhang_4', .35, 1.6, 45, 1300, aus=.6, tempo=.5), .30, 0, 'gross', bild=False)
for i in range(5): G(f'E34#3+{.12 + .4*i:.2f}', 'Knopf rutscht durch das Knopfloch', stoff(1.2, 3500), .17, 0, 'nah', bild=False)
G('E34#8+.2', 'Kopf kippt weg', K('vorhang_2', .8, 1.9, 45, 1100, aus=.5, tempo=.55), .24, 0, 'gross', bild=False); G('E34#8+1.2', 'Haken', K('riegel_1', .85, 1.2, 400, None, tempo=1.3), .07, 0, 'nah', bild=False)
faden = lambda i, tempo=.6: K('reissverschluss_1', [.98, 1.60, 1.1, 1.75][i % 4], [.98, 1.60, 1.1, 1.75][i % 4] + .24, 100, 3200, aus=.12, tempo=tempo)
for i, d in enumerate((.35, 1.3, 2.4)): G(f'E35+{d}', 'Futter spannt sich', stoff(.75, 2600), .06, .1*(-1)**i, 'nah', bild=False)
for i in range(3): G(f'E35#10+{.27 + .13*i:.2f}', 'Faden am Auge reisst', faden(i, .9), .15, .1, 'nah', bild=i == 0)
G('E35#14+.02', 'Klappe hebt sich', stoff(.7), .15, 0, 'nah'); G('E35#14+.30', 'Naht spreizt sich', K('turm_eisen_knarrt', 1.0, 1.75, 180, 3200, aus=.3, tempo=.8), .13, 0, 'nah', bild=False)
for i in range(4): G(f'E35#14+{.36 + .16*i:.2f}', 'Stich fuer Stich', faden(i), .13, .1*(-1)**i, 'nah', bild=False)
for i in range(3): G(f'TASCHEN+{.32 + .12*i:.2f}', 'Naht zieht sich zu', faden(i + 1, .8), .14, .1*(-1)**i, 'nah', bild=False)
G('TASCHEN+.66', 'Klappe faellt zu', stoff(1.1), .18, 0, 'nah')
for i, d in enumerate((.3, 1.5, 2.7)): G(f'R13+{d}', 'Naht knarzt', faden(i), .06, .1*(-1)**i, 'nah', bild=False)
G('D2+.22', 'Schranktuer fliegt auf', K('tuer_knallt', .45, 1.4, aus=.4), .75, 0)
for i, d in enumerate((.42, .60, .78)): G(f'D2+{d}', 'Aermel packen zu', stoff(1.2), .20, .3*(-1)**i, bild=False)
for i in range(4): G(f'FEST+{.1 + .33*i:.2f}', 'Aermel halten fest', stoff(1.1, 3500), .19, .25*(-1)**i, bild=False)
G('RENN+.05', 'Schluesselbund in der Faust', K('schluesselbund_1', .95, 1.6, aus=.3), .05, .1, 'vf', bild=False); G('E38#5', 'Schluesselbund', K('schluesselbund_2', 2.38, 2.75, aus=.15), .10, .1, 'vf', bild=False)
G('HALT+.30', 'Rolltreppe bleibt stehen', ruck(3, 2.62, 3.4, .85), .26, 0, 'vf')
G('NAHT+.46', 'Jackenknopf blinzelt nass', tropf(3, .6), .20, 0, 'nah')
for i, t in enumerate(('E40+.1', 'E40#4', 'E40#6', 'T26+.05')): a = [.98, 1.60, 1.1, 1.75][i]; G(t, 'Naht zieht sich zu', K('reissverschluss_1', a, a + .24, 100, 3200, aus=.12, tempo=.6), .16, .1*(-1)**i, 'nah', bild=False)
G('KOMMT+2.25', 'streicht den Fussel ab', stoff(1.3), .05, .1, 'vf', bild=False)
G('SCHLUEF+.36', 'Schluessel fallen auf die Fliesen', K('klassentreffen_schluessel_faellt', 1.1, 2.4, aus=.5), .40, 0, 'vf')
G('E41+.10', 'Buegel', K('turm_eisen_knarrt', 1.2, 1.5, 500, 5200, aus=.1, tempo=1.7), .06, .1, 'sk', bild=False)
G('NEUER+.10', 'Tuer', K('tuer_zu', .3, .95), .14, -.3, bild=False); G('BLINZ+.43', 'Knopf blinzelt nass', tropf(1, .6), .20, 0, 'nah')
for i in range(3): G(D('WINKEND') + .12 + i*np.pi/6.0, 'Aermel winkt', stoff(.9), .05, .3, bild=False)
# Schrecktoene: kurz und selten
for t, g, q in (('E1+.02', .10, 1.), ('T10#3+.1', .12, 1.), ('D0-.1', .07, 1.), ('E23#8', .09, 1.), ('KLICK2+1.75', .09, .9), ('E33', .12, 1.), ('E34#13', .07, .9), ('E39', .20, .85), ('SCHLUEF+.95', .16, .8), ('BLINZ+.43', .14, .9)): weichG(t, K('schlag_tief', 0, 3.4, None, 900, ein=.002, aus=1.6, tempo=q), g, 0, 'gross')
# ---------------------------------------------------------------- Radke hat eigene Laute (tiefer Atem, Schlucken, feuchte Falten); die sechs Wachen fluestern nur, wenn niemand spricht
def laut_von(t, name, von, bis, laut, pan=0., ort=None, tempo=1., lo=45, hi=2600, ein=.25, aus=.5): weichG(t, K(name, von, bis, lo, hi, ein=ein, aus=aus, tempo=tempo), laut, pan, ort)
for t, n, v, b, g, p, o, q in (('AUGENZU+.05', 2, 0, 1.0, .10, .1, None, .9), ('GEHT+.1', 1, 0, 1.3, .08, .2, None, .85), ('FUNKSTILL+1.3', 2, 0, 1.6, .075, -.3, None, .8), ('ABSTEIG+1.0', 2, 0, 1.0, .07, .5, 'vf', .8), ('KEGEL+.9', 1, 0, 1.5, .11, .3, 'vf', .8), ('SCHULTER+.0', 2, 0, .8, .09, .1, None, .9),
    ('HOCKE+.5', 2, 0, 1.4, .10, .2, None, .8), ('FLACH-.05', 1, 0, .6, .10, .2, None, .8), ('KLAPP+.95', 2, 0, 1.0, .20, 0, 'gross', .7), ('TASCHEN+.0', 1, 0, 1.0, .20, 0, 'gross', .7), ('E35-.45', 1, 0, 1.2, .14, 0, 'gross', .75), ('FEST+.2', 2, 0, 1.2, .16, 0, None, .75), ('KOMMT+.5', 2, 0, 1.6, .13, .1, 'vf', .75), ('SCHLUEF+1.0', 2, 0, .8, .09, .1, 'vf', .8), ('NEUER+.15', 2, 0, .9, .07, .1, None, .9)): laut_von(t, f'atem_schacht_{n}', v, b, g, p, o, q)
for t, n, g in (('AUGENZU+.10', 1, .10), ('KNOEPFE+.05', 2, .16), ('BLINZ+.05', 1, .11)): laut_von(t, f'schluck_tief_{n}', .9, 2.1, g, 0, 'nah', 1., 45, 1800, .15, .3)
for t, v, b, g, p in (('WINKT+.05', 5.6, 6.4, .035, .2), ('STREICH+.1', 2.6, 4.0, .045, -.2), ('SEGEL+.1', 7.2, 8.4, .045, -.2), ('TASCHEN+.1', 3.0, 3.8, .06, 0), ('FEST+.1', 5.4, 6.6, .06, 0), ('STEIG+.2', 2.6, 3.8, .035, 0)): laut_von(t, 'fluestern_3', v, b, g, p, None, 1., 250, 6000, .2, .4)
# Tonis leiser Atem in den Pausen, Stuhl und Stoff bei jeder sichtbaren Bewegung
tmp = np.zeros((N, 2)); atme(tmp, [[D(t), D(t) + .5, 'toni'] for t in ('FUNKSTILL+.35', 'SCHLUESSEL+.45', 'ETIKETT+.4', 'KNOPF+.5', 'ZEILE+.4', 'TUERZU+1.0', 'TUERZU+1.9', 'KLICK+.2', 'STREICH+.35', 'STREICH+1.2', 'SEGEL+.75', 'AUFSCH+.35', 'SCHULTER+.3', 'STUHL+.3', 'HOCKE+1.2', 'KNOEPFE+.5', 'NAHT+.15')], 'frau', .020, ordner=KD, saat=8); leg(fx, 0, tmp)
G('E3+.45', 'Stuhl rueckt an den Tisch', K('stuhl_3', .45, 1.7, 70, 2400, aus=.2), .075, 0, bild=False); G('E9+.15', 'Stuhl knarrt', K('stuhl_1', .2, .9, 70, 2000, aus=.2), .035, 0, bild=False); G('E10#6+.35', 'reibt sich das Gesicht', stoff(.9), .06, .1, bild=False)
for i, t in enumerate(('T6-.12', 'E8-.1', 'T12-.15', 'T14-.1', 'T15-.1', 'E16#5', 'T19-.12', 'E19-.1', 'E23#8+.2', 'T21-.05', 'E26#4', 'T22-.1', 'T23-.12', 'E31+.4', 'T24-.1', 'T25-.1', 'E37#12', 'E39+.4')): G(t, 'Jacke bewegt sich', stoff(.95 + .05*(i % 3)), .045, .08*(-1)**i, bild=False)
# Raumklang je Ort, sehr leise und nur als Grund: Roehren im Wachraum, weiter Flur, Schrank. Vor jedem Schreck und in den Stillen reisst er ab
def schleife(name, von, bis, lo, hi):
    x = K(name, von, bis, lo, hi, ein=0, aus=0); u = int(1.0*SR); L_ = len(x) - u; w = np.sqrt(np.linspace(0, 1, u)); y = x[:L_].copy(); y[:u] = y[:u]*w + x[L_:]*w[::-1]; y = np.tile(y, N//L_ + 1)[:N]; return y/np.sqrt((y**2).mean())
GRUND = {'wr': (schleife('neonroehre', 2.2, 7.5, 90, 2200), .0020), 'vf': (schleife('klinikflur_1', 1, 29, 60, 1100), .0024), 'sk': (schleife('klassentreffen_keller_raumton', 1, 29, 50, 900), .0027)}
for o, (y, g) in GRUND.items():
    h_ = np.zeros(N)
    for i, q in enumerate(SZ):
        if q[1] == o: h_[int(q[0]*SR):int((SZ[i + 1][0] if i + 1 < len(SZ) else DAUER)*SR)] = 1
    n_ = int(.12*SR); h_ = oaconvolve(h_, np.hanning(n_)/np.hanning(n_).sum(), 'same'); fx += np.stack([y, np.roll(y, 900)], 1)*(h_*g)[:, None]
# ---------------------------------------------------------------- Musik: erst ab Bild 5, sehr leise
def stueck(name): x = lade(f'{ND}/{name}'); h = np.sqrt(np.convolve(x[::48]**2, np.hanning(2001)/1000, 'same') + 1e-6); return x*np.interp(np.arange(len(x)), np.arange(len(h))*48, .12/np.maximum(h, .02))   # Pegel ausgleichen
DOP = stueck('Doppelg_nger__Dark__Unsettling_Horror_Music__Copyright_Safe.mp3'); JAGD = stueck('Horror_Chase_Music_-_Scary_Movie_Intense_Suspense_Instrumental_Royalty_Free.mp3'); STEIG = stueck('Suspense_Sound_Effect_-_Scary_Rising_Horror.mp3')
mus = np.zeros((N, 2))
def musik(q, t0, t1, ab, laut, ein=2., aus=2.): a, b = D(t0), D(t1); x = raute(filt(q[int(ab*SR):int((ab + b - a)*SR)], 45, 5200), ein, aus); leg(mus, a, np.stack([x, np.roll(x, 380)], 1), laut)
musik(DOP, 'E9-.2', 'T10#3+.1', 20, .36, 5, .25); musik(DOP, 'LUECKE+.9', 'T17e+.12', 60, .75, 3, .3); musik(DOP, 'F5-.05', 'E19e', 150, .8, .8, .8)
musik(JAGD, 'E19#4', 'E20#3', 12, 1.0, .5, 1.2); musik(DOP, 'E20', 'E24#5', 210, .85, 1.5, .6); musik(JAGD, 'E24#5', 'TUERZU+.4', 40, 1.0, .4, .3); musik(DOP, 'T20', 'POCH-.05', 250, .8, 1.5, .25)
musik(DOP, 'E27', 'KLOPF-.02', 300, .8, 1., .25); musik(DOP, 'R9', Z['H5']['w'][4]['b'], 340, .75, 3, .3); musik(DOP, 'E32', 'E34#3', 385, .85, .8, 1.); musik(STEIG, 'E34#2', 'GONG3', 20, .85, 1.5, .4)
musik(JAGD, 'D2+.15', 'STEIG', 70, 1.1, .2, 1.5); musik(DOP, 'STEIG-.5', 'HALT+.3', 440, .8, 1.5, .4); musik(DOP, 'E39', 'KOMMTe', 480, .9, .8, .3); musik(DOP, 'E41', 'WINKENDe', 520, .7, 1.5, 1.5)
# ---------------------------------------------------------------- Spannung aus Angst, in Wellen; reisst vor jedem Schreck ab (FILMREGELN: Schreckmomente und Spannung)
SCHRECK = [D('BUEGEL+1.25'), D('DREHT+.73'), D('POCH+.14'), D('KLAPP+.60'), D('WINKEND+2.14')]; RUHE = [1.1, .75, .85, .60, 1.35]
nah = lambda n: stueck('../' + os.path.basename(KD) + f'/{n}.ogg'); TEP = [nah('spannung_teppich_1'), nah('spannung_teppich_2')]; tz = [0]
def teppich(t0, t1, laut):
    a, b = D(t0), D(t1)
    while a < b - 2: q = TEP[tz[0] % 2]; tz[0] += 1; e = min(b, a + len(q)/SR - .1); musik(q, a, e, 0, laut, 4 if e - a > 9 else 1.5, 4 if e < b else .4); a = e - 4 if e < b else b
for a, b, g in (('E1', 'R0', .5), ('E3#6', 'T6e', .7), ('H4', 'T7', .7), ('T9e', 'E9', .8), ('E12', 'BUEGEL+1.2', .8), ('E15', 'T14', .8), ('GONG', 'E16e', .7), ('E18', 'LEER2', .7), ('E21', 'DREHT+.72', .8), ('T20', 'T21-.2', .8), ('E26', 'POCH', .7), ('E28', 'KLOPF', .7), ('E30', 'STUHL', .7), ('T24', 'KLAPP+.6', .8), ('E37#12', 'KOMMTe', .8), ('E41', 'WINKEND+2', .8)): teppich(a, b, g)
for i, t in enumerate(SCHRECK): z = t - RUHE[i]; musik(nah('herz_schneller_%d' % (1 + i % 2)), z - 14.6, z, .2, (.9, .9, 1.0, 1.0, 1.2)[i], 5, .15); musik(nah('geigen_steigen_%d' % (1 + i % 2)), z - 14.6, z, .2, (.55, .6, .65, .65, .8)[i], 6, .12)
z = D('LEER4'); musik(nah('herz_schneller_1'), z - 14.6, z, .2, 1.0, 5, .1)
sch = np.zeros((N, 2)); sk = lambda n: lade(f'{KD}/{n}.ogg')
for i, t in enumerate(SCHRECK):
    j = 1 + i % 2; kraft = (1.40, 1.20, 1.52, 1.25, 1.42)[i]; w = [sk(f'schreck_schlag_{j}'), sk(f'schrei_verzerrt_{j}'), sk(f'geigen_reissen_{j}'), sk(f'knochen_brechen_{j}')]
    w += [sk(f'schrei_verzerrt_{3 - j}'), sk(f'geigen_reissen_{3 - j}')]
    y = np.zeros((N, 2)); schlag(y, t, w, [kraft*g for g in (.8, 1., 1., .9, .7, .7)[:len(w)]]); a = int(t*SR); ab = (1.15, 1.15, 1.25, 1.1, 3.6)[i]; y *= np.interp(np.arange(N), [a, a + int(ab*.45*SR), a + int(ab*SR), N], [1, .7, 0, 0])[:, None]; sch += y   # vor dem naechsten Satz ausgeklungen
    stille(mus, t, RUHE[i], .12); stille(fx, t, RUHE[i], .12, .35 if i in (0, 4) else .10)   # davor nur ein leises Knarren oder Atem
sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT')
# ---------------------------------------------------------------- Mischen: Musik weicht der Stimme, vier voellige Stillen
h = np.sqrt(np.convolve((st.mean(1)[::48])**2, np.hanning(161)/80, 'same')); duck = np.interp(np.arange(N), np.arange(len(h))*48, 1 - np.clip(h/.05, 0, 1))[:, None]
m = mus*(.24 + .76*duck)*.124; hm = np.sqrt(np.convolve((m.mean(1)[::48])**2, np.hanning(501)/250, 'same')); m *= np.interp(np.arange(N), np.arange(len(hm))*48, np.minimum(1, .0100/np.maximum(hm, 1e-6)))[:, None]; still = np.ones(N)
w = Z['H5']['w']; na = next(i for i, q in enumerate(w) if q['t'].lower().startswith('nicht')); STILLE = [('LEER1', 'LEER1e'), ('LEER2', 'LEER2e'), (w[na - 1]['b'] + .06, w[na]['a'] - .03), ('LEER4', 'LEER4e')]
for a, b in STILLE:
    a, b = int((D(a) + .02)*SR), int((D(b) - .02)*SR); n = int(.10*SR)
    if b - a > 2*n: still[a:b] = 0; still[a:a + n] = np.linspace(1, 0, n); still[b - int(.02*SR):b] = np.linspace(0, 1, int(.02*SR))
s_ = still[:, None]; fx = fx*(.70 + .30*duck)*s_; m = m*s_; st_ = st*np.maximum(s_, (h.max() > 0)*1.)*1.0; mix = st_ + fx + m
mix = filt(mix.T, 28).T if False else np.stack([filt(mix[:, c], 28) for c in (0, 1)], 1); n = int(.6*SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]
mix = np.tanh(mix*1.2)/1.2; assert np.isfinite(mix).all(); sf.write(B + '/roh.wav', mix/max(1, np.abs(mix).max()), SR, subtype='FLOAT'); sf.write(B + '/effekte.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted(E, key=lambda q: q[0]), open(B + '/ereignisse.json', 'w'), ensure_ascii=False)
q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); T = lambda x, a, b: x[int(a*SR):int(b*SR)]
print('Stimme %.1f dB, Musik %.1f, Effekte %.1f, Spitze %.2f, Ereignisse %d' % (q(st), q(m), q(fx), np.abs(mix).max(), len(E)))
ab = {k: q(T(st, z['a'], z['b'])) - q(T(m, z['a'], z['b'])) for k, z in Z.items() if z.get('w')}; print('Musik unter Stimme (soll >= 18):', {k: round(v) for k, v in ab.items() if v < 18} or 'ueberall ok'); laut = np.median([q(T(st, z['a'], z['b'])) for z in Z.values() if z.get('w')])
pau = [(k, z) for k, z in Z.items() if not z.get('w') and z['b'] - z['a'] > .5]; print('Musik in Pausen unter Stimmpegel (soll >= 14):', {k: round(laut - q(T(m, z['a'], z['b']))) for k, z in pau if laut - q(T(m, z['a'], z['b'])) < 14} or 'ueberall ok')
