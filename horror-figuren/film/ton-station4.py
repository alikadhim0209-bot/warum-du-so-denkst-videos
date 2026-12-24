"""Ton fuer "Station vier": Stimmen, echte Geraeusche (private Klangsammlung), selbst erzeugte Musik.
python3 ton-station4.py <build> [<ordner klaenge>] [<ordner neue klaenge>] -> roh.wav   (Fussaufsaetze: <build>/tritte.json aus tritte-station4.js)"""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, oaconvolve
B = sys.argv[1]; KL = sys.argv[2] if len(sys.argv) > 2 else '/home/user/claude-ai/klaenge'; NEU = sys.argv[3] if len(sys.argv) > 3 else B + '/neu'
SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(4)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x.astype('float32')
def glatt(x, ms): n = int(ms*SR/1000); k = np.hanning(n); return oaconvolve(np.pad(x, (n, n), 'edge'), k/k.sum(), 'same')[n:-n].astype('float32')
def kurve(pts): p = np.array(sorted(pts)); return np.interp(T, p[:, 0], p[:, 1]).astype('float32')
def zeit(d): return np.arange(int(d*SR))/SR
def leg(ziel, t, x, g=1, pan=0):
    i = int(t*SR); x = x[max(0, -i):max(0, N - i)]; j = max(0, i); ziel[j:j+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; ziel[j:j+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def hall(x, d=.7, hell=4500, g=.25):
    h = filt(R.standard_normal(int(d*SR))*np.exp(-zeit(d)*6.9/d), 180, hell); h /= np.sqrt((h**2).sum()); return (x + g*oaconvolve(x, h)[:len(x)]).astype('float32')
tele = lambda x: np.tanh(filt(x, 380, 3300, 4)*3.0)*.44
wand = lambda x: filt(x, 90, 1150, 2)*1.15 + filt(x, 1150, 3000)*.24
dumpf = lambda x: filt(x, 45, 420, 2)*1.5
# ---- Klangsammlung
CACHE = {}
def roh(n):
    if n not in CACHE:
        try: x, sr = sf.read(f'{KL}/{n}.ogg')
        except Exception: x, sr = sf.read(f'{NEU}/{n}.wav')
        x = x.mean(1) if x.ndim > 1 else x; assert sr == SR; CACHE[n] = x*(.7/np.abs(x).max())
    return CACHE[n]
def stueck(n, von=0, dau=None, ein=.006, aus=.08, eben=False):
    x = roh(n)[int(von*SR):(int((von + dau)*SR) if dau else None)].copy(); i, j = min(int(ein*SR), len(x)//3), min(int(aus*SR), len(x)//2); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j)
    return x*(.6/np.abs(x).max()) if eben else x
PEGEL = dict(turnschuh=2.6, kuli=2.4, papier=1.5, stoff=1.7, foto_druck=2.6, turm_tasse=1.6, atem_frau=1.5, aufzug_fahrt=1.5, aufzug_ruck=1.5, schluesselbund=1.6, turm_eisen_knarrt=1.4, turm_tuer_auf=1.6, wassertropfen=1.2, kassettentaste=1.25)   # Ausgleich je Sorte, an den gemessenen Pegeln eingestellt
fx = np.zeros((N, 2), 'float32'); r = np.zeros((N, 2), 'float32')
def k(n, t, g=.3, pan=0, an=0, dau=None, von=None, form=None, raum=0, aus=.08, eben=False):   # an = Stelle in der Aufnahme, die genau auf t liegt
    v = max(0, an - .06) if von is None else von; x = stueck(n, v, dau, aus=aus, eben=eben or dau is not None); g *= PEGEL.get(n.rsplit('_', 1)[0] if n[-1].isdigit() else n, 1)
    if form: x = form(x)
    if raum: x = hall(np.pad(x, (0, int(raum*.7*SR))), raum, 3800, .28)
    leg(fx, t - (an - v), x, g, pan)
# ---- Orte
def maske(o): m = np.zeros(N, 'float32'); s = SZ + [[D, 'ende']]; [m.__setitem__(slice(int(t0*SR), int(t1*SR)), 1) for (t0, q), (t1, _) in zip(s, s[1:]) if q == o]; return m
MF, MS, MZ = (glatt(maske(o), 16) for o in ('fl', 'sz', 'z9')); schwarz = next(t for t, o in SZ if o == 'schwarz'); ort = lambda t: [q for t0, q in SZ if t0 <= t][-1]
# ---- Stimmen
st = np.zeros((N, 2), 'float32')
def spur(n): x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; return np.pad(x, (0, N - len(x))).astype('float32')
def zeile(ks, vor=.12, nach=.12):   # Maske fuer einzelne Zeilen
    m = np.zeros(N, 'float32')
    for q in ks: m[int(max(0, a(q) - vor)*SR):int((e(q) + nach)*SR)] = 1
    return glatt(m, 12)
S = {n: spur(n) for n in ('lena', 'vera', 'tobias', 'wolff')}; raumig = lambda x: hall(x, .38, 4200, .11)*(MS + MZ).clip(0, 1) + hall(x, 1.0, 3900, .20)*MF
x = S['lena']; m = zeile(['L39']); y = raumig(x*(1 - m)); st += np.stack([y, y], 1); y = tele(x*m)*.95; st += np.stack([y, y], 1)
x = S['vera']; m = zeile(['V17']); y = raumig(x*(1 - m)); st += np.stack([y*1.04, y*.96], 1); y = x*m; y = hall(filt(y, 170, 4800)*1.05, .5, 3200, .22); st += np.stack([y*.97, y*1.03], 1)
x = S['tobias']; g = [f'T{i}' for i in range(9)] + ['T21']; mg = zeile(g, .1, .0); mt = zeile(['T9']); mk = zeile([f'T{i}' for i in range(10, 15)]); y = tele(x*mg); st += np.stack([y, y], 1)
y = hall(wand(x*mt), .9, 1800, .35)*.62 + hall(filt(x*mk, 170, 5200)*1.04, .7, 3400, .2) + raumig(x*(1 - mg - mt - mk).clip(0, 1)); st += np.stack([y*.95, y*1.05], 1)
x = S['wolff']; m = zeile([f'W{i}' for i in range(6)], .1, .0); y = tele(x*m)*.95; st += np.stack([y*1.1, y*.88], 1); y = raumig(x*(1 - m)); st += np.stack([y*.97, y*1.03], 1)
del x, y, m, mg, mt, mk; huelle = glatt(np.sqrt(np.abs(filt(st.mean(1)**2, None, 12)).clip(0)), 60); duck = 1 - .64*np.clip(huelle/.06, 0, 1)
# ---- Raumton: Aufnahmen ueberblendet aneinandergereiht, abwechselnd, nie dieselbe zweimal hintereinander
def teppich(ns, lo=None, hi=None, blende=3.0):
    y = np.zeros(N + 40*SR, 'float32'); t = 0; i = 0; b = int(blende*SR)
    while t < N: x = roh(ns[i % len(ns)]).copy(); q = np.sin(np.linspace(0, np.pi/2, b)); x[:b] *= q; x[-b:] *= q[::-1]; y[t:t+len(x)] += x; t += len(x) - b; i += 1
    y = filt(y[:N], lo, hi); return y/np.float32(np.sqrt((y**2).mean()))
TK = a('KLACK', .10); ruhe = kurve([(0, 1), (a('SITZEN'), 1), (a('SITZEN', 1.2), .45), (a('SCHLURF'), .45), (a('LICHTAN', 1.0), .5), (a('LICHTAN', 1.4), 1), (TK, 1), (TK + .05, .12), (a('TASTEN'), .12), (a('T16'), .5), (a('BETT', 2), 1), (a('STILLE'), 1), (a('STILLE', .1), .45), (schwarz, .45), (schwarz + .03, 0), (D, 0)])
nq = stueck('neonroehre', 1.0, 6.2, .5, .5); neon = np.zeros(N + 8*SR, 'float32')
for i in range(int(D/5.7) + 1): j = int(i*5.7*SR); neon[j:j+len(nq)] += nq
neon = neon[:N]/np.sqrt((neon[:N]**2).mean()); licht = kurve([(0, 1), (a('LICHTAUS', 2.34), 1), (a('LICHTAUS', 2.36), 0), (a('LICHTAN', 1.04), 0), (a('LICHTAN', 1.06), 1), (a('LAMPE', .74), .8), (a('LAMPE', .76), .6), (a('LAMPE2', .56), .4), (a('LAMPE3', .56), .2), (a('GESTALT', -.2), .1), (a('PLING'), .1), (a('PLING', .1), 1), (a('STILLE'), 1), (D, 0)])
f1, f2, f3 = teppich(['klinikflur_1', 'klinikflur_2'], 45, 2600), teppich(['klinikflur_4', 'klinikflur_1'], 60, 1500), teppich(['klinikflur_2', 'klinikflur_4'], 40, 420)
bett = (f1*.0095 + neon*.0042*licht)*MF + f2*.0062*MS + f3*.0070*MZ; r[:, 0] += bett*ruhe; r[:, 1] += np.roll(bett*ruhe, 700)
uhr = stueck('wanduhr', 0, 14.2, .01, .02); ul = np.zeros(N + 20*SR, 'float32')
for i in range(int(D/14.0) + 1): j = int(i*14.0*SR); ul[j:j+len(uhr)] += uhr
ul = filt(ul[:N], 200, 6500); nah = kurve([(0, 1), (a('UHR', -.1), 1), (a('UHR'), 3), (e('UHR'), 1.5), (e('EINS'), 2.6), (a('LICHTAUS'), 1), (a('SITZEN', 1), 1.7), (a('SCHLURF'), 1.6), (a('KLAPPE'), 1), (a('SCHATTEN', 3), .7), (a('LICHTAN'), 1), (a('TOT', 4), 1.8), (e('FOTO'), 1.8), (a('NAH'), .9), (D, 1)])
leg(r, 0, ul*MS*nah*.022*(1 - .5*(1 - duck)), 1, .35)
# ---- Selbst erzeugte Klangfarben der Musik
def schlag(f=46, d=1.6, hart=.5): t = zeit(d); x = np.sin(2*np.pi*(f*t + 34*(1 - np.exp(-t*22))/22))*np.exp(-t*3.2) + hart*filt(R.standard_normal(len(t))*np.exp(-t*26), 60, 1500); return hall(x, 1.2, 2200, .3)
def streich(fs, d, an_=.1, ab=.4, zitter=.004, hell=3800):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in range(2): ph = 2*np.pi*np.cumsum(f*(1 + zitter*np.sin(2*np.pi*(5 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.15 for h in range(1, 9))
    g = np.clip(t/an_, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1); return np.stack([filt(y[:, c]*g, 120, hell) for c in (0, 1)], 1)/len(fs)
mus = np.zeros((N, 2), 'float32')
def legs(t, y, g): i = int(t*SR); y = y[:max(0, N - i)]; mus[i:i+len(y)] += y*g
def ton(f, d, k_=9): t = zeit(d); return (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t))*np.exp(-t*k_)
bumm = lambda t, g=.4, f=42, d=2.0, h=.3: leg(mus, t, schlag(f, d, h), g)
# ---- Schritte: Einzelschritte aus den Aufnahmen
TS = [.85 + .75*i for i in range(15)]; SL = [.02, .75, 1.45, 2.25, 2.95, 3.85, 4.40, 5.0, 5.55, 6.2, 7.15, 8.2, 9.05, 9.8]; ST = [('schritt_stein_1', 0), ('schritt_stein_2', .45), ('schritt_stein_3', 0), ('schritt_stein_4', 0), ('schritt_stein_1', .6), ('schritt_stein_3', 1.05), ('schritt_stein_4', .9), ('schritt_stein_1', 1.3)]; zl = {'t': 0, 's': 0, 'w': 0}
def schuh(t, g=.11, pan=0, form=None): i = zl['t']; zl['t'] += 1; k('turnschuh', t, g*(1 + .12*((i*7) % 5 - 2)/2), pan, an=TS[(i*4) % 15], dau=.52, eben=True, form=form, raum=.8 if ort(t) == 'fl' else .3)
def schlapp(t, g=.12, pan=0, form=None): i = zl['s']; zl['s'] += 1; k('schlurfen', t, g*(1 + .14*((i*5) % 7 - 3)/3), pan, an=SL[(i*5) % 14] + .12, dau=.62, eben=True, form=form, raum=.9 if ort(t) == 'fl' else .3, aus=.2)
def stiefel(t, g=.15, pan=0, form=None): i = zl['w']; zl['w'] += 1; n, o = ST[(i*3) % 8]; k(n, t, g*(1 + .1*((i*5) % 5 - 2)/2), pan, an=o, dau=.42, eben=True, form=form or (lambda x: filt(x, 60, 3600)), raum=1.0, aus=.15)
letzte = {}
for t, s, X, zz in sorted(json.load(open(B + '/tritte.json'))):
    if t - letzte.get(s, -9) < (.45 if a('RUNDE') < t < e('RUNDE') else .27) or s == 'vera' and t > a('RUECK'): continue
    letzte[s] = t; g = {'lena': .10, 'vera': .34, 'wolff': .21}[s] if s != 'lena' or t < a('LAMPE2') else .15; {'lena': schuh, 'vera': schlapp, 'wolff': stiefel}[s](t, g, float(np.clip(X*.2, -.4, .4)))
# ---- Rufsummer (Leitklang), Lautstaerke je nach Ort, unter Sprache stark zurueck
RN = ['schwesternruf_1', 'schwesternruf_3', 'schwesternruf_4', 'schwesternruf_2']; RO = {'schwesternruf_1': 0, 'schwesternruf_2': .4, 'schwesternruf_3': .25, 'schwesternruf_4': .05}
def summer(t0, t1, g, schritt=2.1, form=None):
    i = 0
    while t0 + .3 < t1:
        n = RN[i % 4]; d = min(1.05, t1 - t0); fern = ort(t0) != 'fl'; sprich = any(a(q) - .1 < t0 + .5 < e(q) for q in Z if Z[q].get('w')); k(n, t0, g*(.5 if fern else 1)*(.35 if sprich else 1), .1, an=RO[n], dau=d + .06, raum=1.0, aus=.05, form=(lambda x: filt(x, 200, 2800)*2.2) if fern else form); t0 += schritt; i += 1
summer(a('TITEL', .85), a('L0', -.1), .26, 1.75); summer(a('RUFLICHT', .45), a('KNOPF', 1.2), .20); summer(a('KAFFEE'), a('KNOPF2', .85), .17); summer(a('L14', -1), a('T7'), .06, 2.6); summer(a('KLAPPEAUF', -3), a('KLAPPEAUF', 1.2), .15, 1.7); summer(a('LICHT', .1), a('W6'), .10, 1.8)
# ---- 1/2 Schwesternzimmer
k('papier', a('ZETTEL', .35), .10, .1, an=.15, dau=1.3)
def schreiben(t0, t1, g, von): k('kuli', t0, g, -.05, an=von, dau=t1 - t0, aus=.15, eben=True)
schreiben(a('SCHREIBEN', .4), e('SCHREIBEN'), .15, 1.0); schreiben(a('V6', .2), e('V6', -.1), .05, 5.1); schreiben(a('L6', .2), e('L6', -.6), .045, 1.9)
k('foto_druck_1', a('KARTE', 1.15), .05, .1, dau=.5); k('stoff', a('KARTE', .1), .07, 0, an=.05, dau=.8)
k('schublade', a('SCHUBLADE', 1.72), .30, .2, an=3.40, von=2.45, dau=1.5)
k('stoff', a('ZUMAUFZUG', -.2), .06, .1, an=.05, dau=.7); k('papier', a('ZUMAUFZUG', .1), .06, .1, an=.15, dau=.6)
k('aufzug_ruck_2', a('TUERZU', .40), .10, .3, an=.65, dau=1.6, raum=.8); k('aufzug_fahrt_1', a('TUERZU', .45), .20, .3, an=0.45, dau=3.3, raum=.8, aus=.6); k('stahltuer_4', a('TUERN', .88), .13, .3, dau=1.2, raum=1.0, form=lambda x: filt(x, 60, 1800))
k('aufzug_ruck_1', a('TUERN', 1.3), .10, .3, an=2.45, dau=1.0, raum=1.0, form=lambda x: filt(x, 40, 900))   # die Kabine faehrt nicht: ein Ruck, dann nichts
# ---- 3 Die Stimme
klick = lambda t, g=.20, i=1: k(f'kassettentaste_{i}', t, g, .3, an=.05 if i < 4 else .0, dau=.22, aus=.06)
knack = lambda t, g=.14, i=1: k(f'funk_{i}', t, g, .3, an={1: .45, 2: 1.05, 3: .25, 4: .8}[i], dau=.16, von={1: .42, 2: 1.0, 3: .22, 4: .76}[i], aus=.05)
klick(a('KNOPF', .72), i=1); knack(a('T0', -.1), .10, 1); k('stoff', a('TASCHE', .25), .09, 0, an=.05, dau=1.2); knack(e('T3', -.03), .22, 2); klick(a('ABRISS', .06), .22, 2)
def faust(t, g, i=0, form=None, pan=-.1): n, o = [('faust_tuer_1', 0), ('faust_tuer_4', 0), ('faust_tuer_2', .30), ('faust_tuer_3', .55), ('faust_tuer_1', .5), ('faust_tuer_2', .85), ('faust_tuer_3', 1.1)][i % 7]; k(n, t, g, pan, an=o, von=max(0, o - .02), dau=.22, eben=True, form=form or dumpf, raum=1.1, aus=.08); leg(fx, t, schlag(52, .7, .2), g*.45, pan)
for i, o in enumerate((.55, 1.35, 2.15)): faust(a('FAUST', o), .62, i)
# ---- 4 Das Schild
k('turm_tasse', a('KAFFEE', 4.05), .13, -.1, an=.3, dau=.8); k('papier', a('KAFFEE', 2.8), .06, 0, an=.15, dau=.9)
klick(a('KNOPF2', .42), i=3); knack(a('T4', -.1), .10, 3); knack(e('T5', -.03), .20, 4); klick(a('LOS', .10), .20, 1); k('atem_frau', a('LOS', 1.2), .10, 0, an=1.55, dau=1.4, aus=.3); klick(a('LOS', 3.42), i=2); knack(a('T6', -.12), .10, 1); knack(e('T6', .02), .12, 3); klick(e('T6', .36), .15, 4)
k('stoff', a('UHR', 2.0), .07, 0, an=.05, dau=.7); k('turm_tuer_auf', a('DOSE', .15), .10, -.3, an=.4, dau=1.0); k('stoff', a('DOSE', 1.55), .10, -.3, an=.05, dau=1.2); k('kassettentaste_4', a('EINS', .35), .12, .3, dau=.3)
WA = a('WASSER', 6.1); k('wasser_schiesst', WA, .62, .2, an=.35, dau=1.6, raum=.8, aus=.9)   # Rauschen laeuft, bis der Hahn zu ist
wl = stueck('wasser_schiesst', 1.2, 5.6, .8, .8, True)
wq = np.zeros(int((a('HAHN', 2.0) - WA)*SR) + 6*SR)
for i in range(5):
    j = int((.6 + i*3.8)*SR)
    if j < len(wq): wq[j:j+len(wl)] += wl[:len(wq) - j]
z = np.arange(len(wq))/SR; zu = a('HAHN', .9) - WA; wq *= np.clip((z - .3)/1.2, 0, 1)*np.interp(z, [0, zu, zu + .9, zu + 1.05], [1, 1, .15, 0]); leg(fx, WA, hall(wq, .6, 5000, .2), .55, .15)
k('turm_eisen_knarrt', a('HAHN', .95), .10, .1, dau=1.0); k('wassertropfen_1', a('HAHN', 2.3), .20, .1, an=.2, dau=1.8, raum=.9); k('erschrecken_2', WA + .25, .16, 0, an=.3, dau=1.2)
klick(a('L14', -.38), .16, 3); knack(a('T7', -.1), .10, 4); k('koerper_faellt_1', a('KRACH', .02), .75, 0, an=.15, form=dumpf, raum=1.3); k('stahltuer_3', a('KRACH', .02), .38, 0, dau=1.6, raum=1.2, form=lambda x: filt(x, 50, 1400)); leg(fx, a('KRACH'), schlag(38, 2.0, .6), .62); klick(a('KRACH', .10), .15, 2); k('erschrecken_1', a('KRACH', .15), .15, 0, an=.7, dau=1.1)
for i, o in enumerate((1.0, 1.7, 2.4)): faust(a('KRACH', o), .58, i + 3)
# ---- 5 Drei Uhr
k('turm_schalter', a('LICHTAUS', 2.35), .30, -.1, an=.25, dau=.5); k('stromausfall_1', a('LICHTAUS', 2.37), .12, 0, an=.1, dau=2.4, aus=1.2, form=lambda x: filt(x, 40, 1200)); k('tuer_zu', a('LICHTAUS', 2.95), .16, -.2, an=.0, dau=.7, form=lambda x: filt(x, 60, 2600)); k('stoff', a('SITZEN', -1.0), .10, 0, an=.05, dau=1.2)
k('atem_frau', a('SITZEN', 1.6), .055, 0, an=.15, dau=7.6, aus=.6)
tuerf = lambda x: filt(x, 120, 2400); t = a('SCHLURF', -.9); i = 0
while t < a('KLAPPE', -1.2): d = t - a('SCHLURF', 2.25); schlapp(t, .30*np.exp(-(d/2.6)**2) + .035, float(np.clip(d*.22, -.6, .6)), tuerf); t += .62 + .05*((i*3) % 4 - 1.5)/1.5; i += 1
k('tablett', a('SCHLURF', .3), .20, 0, an=4.6, von=4.5, dau=5.3, form=tuerf, raum=.8, aus=1.0)
fernf = lambda x: filt(x, 110, 1500); k('tuerklappe', a('KLAPPE', .5), .20, .4, an=.35, von=.25, dau=1.7, form=fernf, raum=1.3)
def murmel(t, sp, zl_, g, pan): x = S[sp][int(a(zl_)*SR):int(e(zl_)*SR)][::-1]; x = filt(filt(x, 110, 520, 4), None, 700); leg(fx, t, hall(np.pad(x, (0, SR)), 1.3, 900, .7), g, pan)   # rueckwaerts und dumpf: zwei Stimmen, kein Wort zu verstehen
murmel(a('KLAPPE', 1.1), 'vera', 'V8', .13, .35); murmel(a('KLAPPE', 2.2), 'tobias', 'T16', .18, .45); murmel(a('KLAPPE', 3.4), 'vera', 'V9', .12, .35)
k('tuerklappe', a('KLAPPEZU', .30), .26, .4, an=3.60, von=3.1, dau=1.7, form=fernf, raum=1.3)
t = a('KLAPPEZU', .9); t1 = a('SCHATTEN', 2.35); i = 0
while t < t1 + .1: q = (t - a('KLAPPEZU', .9))/(t1 - a('KLAPPEZU', .9)); schlapp(t, .05 + .30*q**1.5, .5*(1 - q), tuerf); t += .60 + .04*((i*3) % 4 - 1.5); i += 1
k('klinke_3', a('SCHATTEN', 4.0), .22, -.25, an=.35, dau=1.0); k('klinke_4', a('SCHATTEN', 7.55), .16, -.25, an=.65, dau=.8); k('atem_frau', a('SCHATTEN', 2.7), .05, 0, an=3.25, dau=1.1, aus=.4)
t = a('SCHATTEN', 9.7); i = 0
while t < a('LICHTAN', -.4): q = (t - a('SCHATTEN', 9.7))/6.5; schlapp(t, .30*max(.02, (1 - q))**1.8, -.5*q, tuerf); t += .62 + .05*((i*3) % 4 - 1.5)/1.5; i += 1
k('atem_frau', a('MUND', 1.0), .085, 0, an=4.55, dau=3.2, aus=.5)
# ---- 6 Kein Dienstplan
k('turm_schalter', a('LICHTAN', 1.05), .28, -.1, an=.25, dau=.5); k('neonroehre', a('LICHTAN', 1.08), .10, 0, an=.35, dau=2.2, aus=1.4); k('hoerer_ab', a('HOERER', 1.35), .30, -.15, an=1.1)
z = zeit(1.0); leg(fx, a('HOERER', 2.35), tele(np.sin(2*np.pi*425*z)*np.minimum(1, np.minimum(z*200, (1.0 - z)*200))*.5), .10, -.2)
knack(e('W5', -.03), .34, 4); k('kassettentaste_3', a('TOT', .02), .10, -.2, an=.05, dau=.2); k('hoerer_ab', a('TOT', 3.95), .26, -.15, an=1.1, dau=.9); k('stoff', a('NAH', .1), .06, 0, an=.05, dau=.9)
k('spind', a('SPIND', .10), .52, .15, an=1.65, von=1.55, dau=2.3, raum=.4); k('stoff', a('SPIND', 1.6), .06, .1, an=.05, dau=.8)
# ---- 7 Der Aufzug
k('schublade', a('LADE', .57), .42, .15, an=.45, von=.35, dau=1.2, eben=True); k('muenzen_2', a('LADE', .85), .08, .15, dau=.9); k('klinke_ruettelt', a('TREPPE', .4), .42, -.35, an=.65, dau=2.7, raum=.9)
z = zeit(.16); pieps = np.sin(2*np.pi*880*z)*np.minimum(1, np.minimum(z*300, (.16 - z)*300))
for t in (a('TREPPE', 2.75), a('TREPPE', 3.0), a('KARTENROT', .55), a('KARTENROT', .8)): leg(fx, t, hall(np.pad(pieps, (0, 9000)), .6, 3500, .2), .085, .2 if t > a('AUFZUG') else -.3)
klick(a('AUFZUG', 1.8), .20, 2); k('aufzug_ding_3', a('AUFZUG', 2.30), .20, .35, dau=1.3, raum=1.0, aus=.3); k('aufzug_fahrt_2', a('AUFZUG', 2.35), .17, .35, an=.35, dau=1.6, raum=.9, aus=.4); klick(a('AUFZUG', 5.75), .20, 3); klick(a('KARTENROT', .15), .15, 1)
def lampe(t, g=.30): k('turm_strom_aus', t, g, 0, dau=1.6, raum=1.3, aus=.6); k('lichtschalter_2', t, g*.9, 0, dau=.4, raum=1.3)
lampe(a('LAMPE', .75)); lampe(a('LAMPE2', .55), .38); lampe(a('LAMPE3', .55), .38); lampe(a('GESTALT', -.2), .42)
t = a('LAMPE', -1.4); i = 0
while t < a('LAMPE2', .3): schlapp(t, .16 + .10*(t - a('LAMPE', -1.4))/6, .1, fernf); t += .66 + .05*((i*3) % 4 - 1.5)/1.5; i += 1
k('atem_frau', a('LAMPE2', 3.6), .09, 0, an=1.55, dau=1.5, aus=.3)
# ---- 8 Der Beweis
k('tuerklappe', a('KLAPPEAUF', .75), .42, .05, an=.35, von=.25, dau=1.8, raum=.9); k('papier', a('PAPIER', .4), .17, .05, an=.15, dau=1.9); k('papier', a('PAPIER', 2.1), .10, 0, an=1.2, dau=1.2)
for o in (.6, 1.3): schlapp(a('LAMPE3', -.9) + o, .16, .1, fernf)
k('schreck', a('GESTALT', 1.2), .16, 0); k('klinke_2', a('TUER', .45), .42, .1, an=.25, dau=1.0, raum=.8); k('stahltuer_1', a('TUER', 1.25), .24, .1, dau=1.3, raum=1.0, form=lambda x: filt(x, 60, 2200)); k('turm_eisen_knarrt', a('TUER', 1.5), .14, .1, dau=1.4, raum=1.0)
k('riegel_1', TK, .75, 0, an=.9, von=.80, raum=1.6); k('stahltuer_2', TK, .55, 0, dau=2.4, raum=1.6); leg(fx, TK, schlag(40, 2.4, .5), .62)
# ---- 9 Zimmer neun
for i, o in enumerate((.35, .95, 1.6, 2.3, 3.0, 3.6)): k('stoff', a('TASTEN', o), .07, .1*(-1)**i, an=.05 + .35*i, dau=.4, eben=True)
k('klopfen', a('TASTEN', 4.0), .07, 0, dau=.25); k('stuhl_4', a('BETT', .1), .08, .3, an=.25, dau=.9); k('stoff', a('BETT', .15), .10, .3, an=.05, dau=1.0)
for i, o in enumerate((2.6, 3.4, 4.2)): k('stoff', a('BETT', o), .06, 0, an=.4 + .5*i, dau=.5, eben=True)
k('foto_druck_2', a('ARMBAND', .9), .05, -.2, dau=.5); k('sog_schnitt_1', a('RUECK', .02), .16, 0, an=1.5, dau=2.6, aus=.6); k('sog_schnitt_3', e('RUECK', -2.3), .10, 0, an=2.2, dau=2.6, aus=.6)
innen = lambda x: filt(x, 60, 900)
k('aufzug_ding_1', a('PLING', .1), .60, .1, dau=1.7, form=lambda x: filt(x, 80, 2200), raum=1.2, aus=.4)
for i in range(7): stiefel(a('PLING', 2.0) + i*.52, .16 + .02*i, 0, innen)
k('stoff', a('PLING', 1.1), .10, 0, an=.05, dau=.7)
for i, o in enumerate((0, .28, .56, .95, 1.22, 1.5)): faust(a('L38', -.35) + o, .40, i, form=lambda x: filt(x, 60, 1500))
# ---- 10 Zwei Stimmen
k('schluesselbund_1', a('LICHT', .5), .11, -.2, dau=2.6, raum=.9); k('schluesselbund_3', a('KARTE2', .6), .06, -.2, dau=1.0); k('schluesselbund_2', a('GEHT', .2), .10, -.1, dau=2.6, raum=.9, aus=.8)
for i, t in enumerate((a('V13', -.6), a('V13', 1.2), a('W7', .2), a('V15', 1.0), a('V15', 2.4))): faust(t, .34, i + 1); faust(t + .26, .26, i + 4)
klick(a('DRUECK', .52), .24, 1); knack(a('L39', -.1), .12, 2); knack(e('T21', .02), .22, 3); klick(a('LOSLASS', .10), .22, 4); k('stoff', a('BEUGEN', .1), .07, -.1, an=.05, dau=.9)
k('aufzug_fahrt_2', a('GEHT', 3.0), .15, .35, an=.35, dau=1.8, raum=1.0, aus=.4); k('stahltuer_4', a('GEHT', 4.55), .11, .35, dau=1.2, raum=1.0, form=innen); k('aufzug_fahrt_3', a('GEHT', 4.7), .16, .3, an=4.6, von=4.0, dau=4.4, form=innen, raum=1.0, aus=1.0)
k('atem_frau', a('STILLE', 1.6), .06, 0, an=4.55, dau=2.6, aus=.5); t = a('STILLE', .9); i = 0
while t < a('V17', -.95): schlapp(t, .16 + .06*i, 0, innen); t += .68; i += 1
k('tuerklappe', a('V17', -.75), .46, .05, an=.35, von=.25, dau=1.8, raum=.6); k('stoff', a('HAND', .4), .08, .05, an=.05, dau=1.1); k('stoff', a('HAND', 2.7), .10, 0, an=.05, dau=1.1); k('papier', a('HAND', 4.6), .17, 0, an=.15, dau=2.2); k('papier', a('BLATT', .6), .06, 0, an=1.0, dau=1.2)
k('turm_schalter', schwarz, .34, 0, an=.25, dau=.6, raum=1.6)
# ---- Musik: tiefe Flaeche, Ton unter Veras Saetzen, Streicher an den Wendepunkten
stk = kurve([(0, .55), (a('TITEL'), 1.0), (a('L0'), .45), (a('V3'), .5), (a('SCHREIBEN'), .55), (a('V6'), .6), (a('L6'), .55), (a('LAECHELN'), .9), (a('ZUMAUFZUG'), .8), (a('TUERN'), .9), (a('ANZEIGE'), .8), (a('RUNDE'), .7), (a('RUFLICHT'), 1.0), (a('T0'), .55), (a('T2'), .7), (a('ERSTARRT'), 1.1), (a('T3'), .9), (e('T3', -.02), 1.0), (e('T3', .03), .12), (a('FAUST', .5), .2), (a('FAUST', 2.4), .9), (a('KAFFEE'), .5), (a('SCHILD'), .8), (a('SCHILD', 3), 1.2), (a('T4'), .6), (a('LOS'), .5), (a('T6'), .6), (a('UHR'), .7), (a('DOSE', 2.8), 1.1), (a('EINS'), 1.0), (a('WASSER'), .9), (WA - 1.4, .6), (WA - .1, .15), (WA, 1.0), (a('HAHN', 2), .6), (a('T8'), 1.0), (a('KRACH'), 1.4), (a('L16'), .6), (a('LICHTAUS', 2.3), .7), (a('LICHTAUS', 2.5), .25), (a('SITZEN', .5), 0), (a('SCHLURF'), 0), (a('SCHLURF', 2), .35), (a('KLAPPE'), .4), (a('SCHATTEN', 1.5), .7), (a('SCHATTEN', 5), 1.5), (a('SCHATTEN', 9.5), 1.0), (a('LICHTAN'), .5), (a('HOERER'), .4), (a('W3'), .7), (a('W4'), .9), (a('TAFEL'), .9), (a('W5'), 1.0), (e('W5', -.02), 1.2), (e('W5', .03), 0), (a('L23', -.1), 0), (a('L23', .4), .6), (a('NAH'), .8), (a('L24'), 1.0), (a('SPIND', .1), 1.2), (a('L25'), .7), (a('LADE'), 1.0), (a('AUFZUG'), 1.1), (a('KARTENROT', .6), 1.2), (a('L27'), .8), (a('LAMPE'), 1.0), (a('LAMPE2'), 1.4), (a('KLAPPEAUF'), .9), (a('T11'), .7), (a('PAPIER', 2), 1.0), (a('T13'), .8), (a('L33'), 1.1), (a('GESTALT'), 1.5), (a('TUER', 3), 1.7), (TK - .02, 1.7), (TK + .02, 0), (a('T16'), 0), (a('BETT', 1), .4), (a('ARMBAND'), .6), (a('T17'), .9), (a('RUECK'), 1.3), (a('T18'), .7), (a('T19'), .7), (a('BLICKE'), .7), (a('T20'), .9), (a('PLING'), .3), (a('LICHT'), .7), (a('V13'), .9), (a('V14'), 1.0), (a('DRUECK'), 1.1), (a('V16'), 1.2), (a('W10'), 1.1), (a('GEHT'), 1.3), (a('GEHT', 6.8), 1.3), (a('STILLE', -.05), 1.2), (a('STILLE', .1), .05), (a('V17', -.8), .1), (a('V17'), .8), (a('HAND'), 1.0), (a('BLATT'), 1.2), (schwarz - .02, 1.7), (schwarz, 0), (D, 0)])
def flaeche(s): return sum(np.sin(2*np.pi*f*(1 + .0012*s)*T + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in [(36.7, .05, 1), (55, .07, .6), (73.4, .09, .5), (77.8, .11, .26), (110, .13, .18), (116.5, .06, .10)])
luft = lambda s: filt(np.random.default_rng(s).standard_normal(N), 380, 900)*(.5 + .5*np.sin(2*np.pi*.08*T + s))*.35
dr = teppich(['drone_dunkel'], 35, 700, 6); 
for s in (0, 1): mus[:, s] += (np.tanh(flaeche(s)*.8) + luft(s + 1) + dr*.55)*stk*.043
vm = kurve([(0, 0), (D, 0)])   # Veras tiefer Ton: setzt mit ihr ein, wird im Lauf des Films staerker
for i in range(18):
    if f'V{i}' in Z: vm[int(a(f'V{i}', -.35)*SR):int(e(f'V{i}', .5)*SR)] = .55 + .035*i
vm = glatt(vm, 700); vt = np.stack([np.sin(2*np.pi*46.25*T + .4*np.sin(2*np.pi*.2*T)) + .45*np.sin(2*np.pi*(69.3 + s*.25)*T) + .16*np.sin(2*np.pi*(98 + s*.3)*T) for s in (0, 1)], 1)*vm[:, None]*.040; vt = vt.astype('float32'); mus += vt
def puls(von, bis, schritt, g):
    y = np.zeros(N, 'float32'); tp = von; z = zeit(.3); x = filt(np.sin(2*np.pi*73.4*z)*np.exp(-z*14) + .3*np.sin(2*np.pi*146.8*z)*np.exp(-z*24), 50, 900)
    while tp < bis: i = int(tp*SR); q = x[:N - i]; y[i:i+len(q)] += q; tp += schritt
    return y*g
mus += ((puls(a('SCHILD'), a('T4', -.2), .6, .05) + puls(a('DOSE'), WA - 1.5, .6, .05) + puls(a('LADE'), a('L27', -.2), .5, .065) + puls(a('LAMPE2'), a('KLAPPEAUF', 1), .33, .08) + puls(a('LAMPE3'), TK, .4, .08) + puls(a('V15'), a('LOSLASS'), .5, .06)))[:, None]
motiv = [(0, 587), (.55, 622), (1.65, 587), (2.2, 440), (3.3, 466)]   # kleine Figur, wiederholt sich an ruhigen Stellen
for t0, g in ((a('L0', -1.2), .012), (a('SCHREIBEN', .5), .016), (a('ZUMAUFZUG', .8), .020), (a('KAFFEE', .8), .014), (a('RUECK', .4), .022), (a('GEHT', 2.4), .022), (a('HAND', 1.6), .018), (schwarz + 1.0, .030)):
    for o, f in motiv: leg(mus, t0 + o, hall(np.pad(ton(f, 1.4, 3.6), (0, 30000)), 1.8, 5200, .5), g, .3*np.sin(o*3))
bumm(0, .30, 44); bumm(a('TITEL', .02), .55, 36, 2.8, .4); legs(a('TITEL', .02), streich([110, 116.5, 175], 3.2, .3, 1.6), .06); bumm(a('LAECHELN'), .26, 40); legs(a('LAECHELN'), streich([147, 156, 220], 2.4, .8, 1.2), .05)
bumm(a('TUERN', .9), .30, 38); legs(a('ANZEIGE', 1.4), streich([110, 117, 165], 3.0, .8, 1.2, .004, 2400), .055); legs(a('RUFLICHT', .4), streich([220, 233, 311], 2.6, .1, 1.6), .05); bumm(a('RUFLICHT', .45), .34)
legs(a('T2', 1.2), streich([98, 104, 147, 156], a('ERSTARRT') - a('T2'), 2.5, .8, .004, 2200), .055); bumm(a('ERSTARRT', .1), .40, 40); legs(a('ERSTARRT', .1), streich([233, 247, 349], 1.7, .1, 1.1), .05)
bumm(a('SCHILD', 3.0), .42, 38, 2.4); legs(a('SCHILD', 3.0), streich([139, 147, 208, 220], 4.0, .3, 1.8), .06); bumm(a('DOSE', 2.8), .34); legs(a('DOSE', 2.8), streich([196, 208, 294], 2.6, .2, 1.4), .05); legs(a('EINS', .3), streich([110, 116.5, 156], WA - a('EINS') - 2.0, 3, 1.0, .004, 1900), .06)
leg(mus, WA - .02, schlag(40, 1.8, .6), .45); legs(WA, streich([311, 330, 466], 1.3, .02, 1.0, .009), .06); legs(a('T8', 2.0), streich([165, 175, 233, 247], a('KRACH') - a('T8') - 2.0, 1.8, .03, .007), .07); legs(a('KRACH'), streich([294, 311, 330, 440], 2.4, .02, 1.8, .009), .065)
legs(a('SCHATTEN', 2.6), streich([87, 92, 131, 139], 7.0, 2.4, 2.0, .005, 2000), .09); legs(a('SCHATTEN', 4.0), streich([622, 659], 4.2, 2.0, 1.4, .012, 5000), .022); bumm(a('SCHATTEN', 2.4), .36, 36, 2.4, .2)
legs(a('W4', -.1), streich([117, 123, 175], 4.2, .8, 1.8, .004, 2400), .055); bumm(a('W4', .2), .32); legs(a('W5', 3.6), streich([147, 156, 220, 233], e('W5') - a('W5') - 3.6, 1.8, .02, .006), .06)
bumm(a('L23', .2), .42, 36, 2.6); legs(a('L23', .2), streich([104, 110, 156, 165], 7.0, 1.5, 1.8, .005, 2400), .07); bumm(w('L24', 5), .34); bumm(a('SPIND', .1), .40, 44, 1.6, .5); legs(a('SPIND', .1), streich([233, 247, 311], 1.6, .02, 1.2, .008), .05); legs(a('L26'), streich([110, 116.5, 175], 5.0, 1.5, .8, .005, 2300), .055)
bumm(a('KARTENROT', .55), .36); legs(w('L27', 4), streich([98, 104, 156], 4.6, 1.0, 1.4, .005, 2300), .065)
for q, g in (('LAMPE', .44), ('LAMPE2', .50), ('LAMPE3', .52)): bumm(a(q, .55 + (.2 if q == 'LAMPE' else 0)), g, 36, 2.6, .5)
legs(a('LAMPE2', .55), streich([147, 156, 220, 233], 5.4, .4, .8, .007), .07); bumm(a('PAPIER', 2.3), .34); legs(a('PAPIER', 2.3), streich([139, 147, 220], 3.2, .6, 1.4), .05); bumm(w('L33', 0), .34, 40)
k('spannung_steigt', a('GESTALT', 1.2), .26, 0, an=3.2, dau=5.6, aus=.8); bumm(a('GESTALT', 1.2), .62, 34, 2.8, .7); legs(a('GESTALT', -.1), streich([220, 233, 247, 311, 330], TK - a('GESTALT') + .1, 4.0, .02, .009, 4800), .13)
bumm(a('T17', .1), .32); legs(a('T17', .1), streich([110, 116.5, 165, 175], 3.6, .8, 1.0, .005, 2500), .065); bumm(a('RUECK', .05), .44, 38, 2.4); legs(a('RUECK', .05), streich([147, 156, 220, 311], 5.0, .2, 2.0, .006), .075); legs(w('T19', 20), streich([98, 104, 147], 5.5, 1.8, 1.8, .004, 2000), .05); bumm(a('T20', 1.9), .34, 36, 2.6)
bumm(a('V13', .2), .44, 36, 2.6, .4); legs(a('V13', .2), streich([117, 123, 185], 4.4, .5, 1.8, .005, 2600), .065); legs(a('L39', -.1), streich([233, 247, 311, 330], e('T21') - a('L39') + .1, 2.0, .03, .008), .06); bumm(a('V16', .1), .46, 34, 2.8, .4); legs(a('V16', .1), streich([110, 116.5, 156, 220], 3.0, .3, 1.6, .005, 2600), .07)
legs(a('GEHT', 4.8), streich([98, 104, 147, 156, 208], 3.55, 1.6, .06, .006, 3000), .10)
for o in (4.9, 5.8, 6.8): bumm(a('GEHT', o), .30, 40, 1.4, .3)
bumm(w('V17', 5), .46, 34, 2.8, .3); legs(a('HAND', .1), streich([110, 117, 165, 175], 8.0, 2.5, 1.5, .004, 2300), .06); tq = a('BLATT', .8); legs(tq, streich([220, 233, 247, 311, 330, 466], schwarz - tq + .02, 4.6, .01, .010, 6000), .19); leg(mus, schwarz, schlag(32, 3.0, .7), .70)
def herz(h0, h1, g0, g1, s0, s1):   # echter Herzschlag, je Paar aus einer anderen Stelle der Aufnahme
    t = h0; i = 0
    while t < h1: q = (t - h0)/(h1 - h0); k('herzschlag', t, g0 + (g1 - g0)*q, 0, an=[.0, 2.75, 5.6][i % 3], dau=.6, von=[.0, 2.70, 5.55][i % 3], eben=True, form=lambda x: filt(x, 30, 400)); t += s0 + (s1 - s0)*q; i += 1
herz(a('SCHLURF', 1.2), a('KLAPPE', -.4), .14, .22, 1.0, .9); herz(a('SCHATTEN', 1.0), a('MUND', 2.5), .22, .40, .85, .68); herz(a('LAMPE', .9), a('KLAPPEAUF', 1.5), .16, .34, .85, .6); herz(a('LAMPE3', .6), TK - .3, .24, .42, .75, .55); herz(a('L39'), a('LOSLASS'), .2, .3, .7, .6); herz(a('HAND', 5.2), schwarz - .2, .22, .42, 1.0, .72)
# ---- Mischung (in Kanaelen und mit float32, damit der Speicher reicht)
nb = .55 + .45*duck; teile = dict(st=st*.92, mus=mus*duck[:, None], raum=r*nb[:, None], fx=fx*nb[:, None]); del st, mus, r, fx, S, dr, f1, f2, f3, neon, ul, vt, vm, stk, bett; q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
for n in teile: teile[n] = teile[n].astype('float32'); sf.write(f'{B}/teil_{n}.wav', teile[n], SR, subtype='FLOAT')
print(' '.join(f'{n} {q(x):.1f} dB' for n, x in teile.items())); zeig = []
for n, z in Z.items():
    if z.get('w'): i, j = int(z['a']*SR), int(z['b']*SR); s1, s2 = (filt(filt(x.mean(1), 300), None, 4000) for x in (teile['st'][i:j], teile['mus'][i:j] + teile['raum'][i:j] + teile['fx'][i:j])); zeig.append(f'{n}:{q(s1) - q(s2):.0f}')
print('Abstand Stimme dB:', ' '.join(zeig)); m = teile.pop('st')
for n in list(teile): m += teile.pop(n)
m = np.stack([filt(m[:, c], 28).astype('float32') for c in (0, 1)], 1); m[-int(.5*SR):] *= np.linspace(1, 0, int(.5*SR), dtype='float32')[:, None]
m = np.tanh(m*1.5)/1.5; print('Spitze %.2f' % np.abs(m).max()); sf.write(B + '/roh.wav', m, SR, subtype='FLOAT')
