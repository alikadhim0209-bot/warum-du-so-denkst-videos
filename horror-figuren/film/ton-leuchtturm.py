"""Ton fuer "Das Logbuch": python3 ton-leuchtturm.py <build> [klang-ordner] -> roh.wav
Braucht plan.json und spur_*.wav (plan.py). Aufnahmen (ElevenLabs, flow uk9nI05IMIWqLHjGKcsB) liegen NICHT im oeffentlichen Repo:
Sie liegen im privaten Repo Claude-AI, Zweig claude/klaenge-leuchtturm, als klaenge/turm_<name>.ogg. Ordner als 2. Angabe, in $KLANG oder <build>/klang. Musik ist selbst gerechnet.
Alle Zeitpunkte sind Handlung + Versatz aus plan.json. Wird im Bild etwas verschoben: nur hier den Versatz aendern."""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
B = sys.argv[1]; K = sys.argv[2] if len(sys.argv) > 2 else os.environ.get('KLANG', B + '/klang'); SR = 48000
P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); R = np.random.default_rng(28)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); zeit = lambda d: np.arange(int(d*SR))/SR
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x
def rand(x, an=.004, ab=.05): x = x.copy(); i, j = int(an*SR), int(ab*SR); f = np.ones(len(x)); f[:i] *= np.linspace(0, 1, i); f[-j:] *= np.linspace(1, 0, j); return x*(f if x.ndim == 1 else f[:, None])
def hall(x, d, hell, g):   # verlaengert um den Nachhall
    h = filt(R.standard_normal(int(d*SR))*np.exp(-zeit(d)*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.concatenate([x, np.zeros(len(h) - 1)]); return y + g*fftconvolve(x, h)
def leg(ziel, t, x, g=1, pan=0):
    i = int(t*SR); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414
    ziel[i:i+len(x)] += (x*g).astype('f4')
def kurve(pts, weich=.08):
    pts = sorted(pts); n = int(D*100) + 2; y = np.interp(np.arange(n)/100, [p[0] for p in pts], [p[1] for p in pts]); m = max(1, int(weich*100)); y = np.convolve(np.pad(y, m, 'edge'), np.hanning(2*m + 1)/np.hanning(2*m + 1).sum(), 'valid')
    return np.interp(np.arange(N)/SR, np.arange(n)/100, y).astype('f4')
def stufen(pts, weich=.08): p = []; [p.extend([(t - .001, alt), (t, v)]) for (t, v), alt in zip(pts, [pts[0][1]] + [v for _, v in pts])]; return kurve(p, weich)
def tempo(x, f): return np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)   # f < 1: tiefer und langsamer
# ---- Aufnahmen: (Name, von, bis) auf Spitze 1
_c = {}; datei = lambda n: next(p for p in (f"{K}/{n}.ogg", f"{K}/turm_{n}.ogg") if os.path.exists(p))
def auf(n, von=0, bis=None, stereo=False):
    if n not in _c: _c[n] = sf.read(datei(n))[0]
    x = _c[n]; x = x if stereo else x.mean(1); x = x[int(von*SR):None if bis is None else int(bis*SR)]; x = rand(x, .003, min(.15, len(x)/SR/4)); return x/np.abs(x).max()
HOLZ = [auf('schritt_holz', t - .02, t + .5) for t in (2.03, 2.92, 4.86, 5.75, 6.85)]; EISEN = [auf('schritt_eisen', t - .02, t + .7) for t in (.9, 1.7, 3.22, 4.02, 4.75, 5.52)]
TICK = [auf('ticken', t - .01, t + .3) for t in (2.03, 2.96, 3.97, 4.96, 5.97, 9.03)]; SCHLAG1 = auf('klopfen', 1.35, 2.5)
fx = np.zeros((N, 2), 'f4'); st = np.zeros((N, 2), 'f4'); mus = np.zeros((N, 2), 'f4'); nr = [0]
# ---- Orte: (ab, Ort, Sturm offen, Sturm gedaempft)
ORT = [(0, 'stube', 0, .15), (a('REIN1', .35), 'stube', .33, .5), (a('SCHLAG14', .25), 'stube', 0, .8), (a('GIBTNACH', 1.0), 'steg', .85, .3), (e('J9', .35), 'stube', 0, .5), (a('TREPPE1'), 'schacht', .06, .6), (a('OBEN1'), 'lampe', .16, .8), (a('AMFUNK'), 'stube', 0, .55),
  (a('SPUREN'), 'schacht', .05, .55), (a('ENDE5'), 'lampe', .14, .75), (a('RUNTER'), 'schacht', .05, .55), (a('RAUS6'), 'stube', 0, .7), (a('RAUS6', 1.7), 'steg', 1, .2), (a('REIN6', 1.0), 'stube', .3, .6), (a('REIN6', 2.0), 'stube', 0, .6),
  (a('RENN7'), 'schacht', .06, .6), (a('GALERIE'), 'steg', .95, .2), (a('STIEFEL'), 'lampe', .2, .8), (a('OFEN'), 'stube', 0, .55), (a('ERSTARRT'), 'stube', 0, .3), (a('S10' if 'S10' in Z else 'S9'), 'stube', 0, .8), (a('REIN9', .35), 'stube', .33, .5), (a('LANGE'), 'stube', .12, .5), (a('LOS9'), 'stube', .3, .5), (a('SCHLAG94', .25), 'steg', .9, .2),
  (a('TOMALLEIN'), 'stube', 0, .55), (a('SEITE10'), 'stube', 0, .4), (a('AUS'), 'stube', 0, 0)]
ort = lambda t: [o for t0, o, *_ in ORT if t0 <= t + .001][-1]
RAUM = dict(stube=(.45, 3800, .13), schacht=(1.9, 3200, .42), lampe=(1.1, 4800, .28), steg=(.25, 3000, .03))
def im(t, x, g, pan=0, o=None): leg(fx, t, hall(x, *RAUM[o or ort(t)]), g, pan)
# ---- Stimmen
tele = lambda x: np.tanh(filt(x, 420, 3000, 4)*4.0)*.36
wand = lambda x: filt(x, 110, 1300)*1.25 + filt(x, 1300, 3600)*.34   # durch die geschlossene Tuer, bleibt verstaendlich
spur = {n: sf.read(f'{B}/spur_{n}.wav', dtype='f4')[0] for n in ('enno', 'jette1', 'spaet', 'tom', 'funk', 'xtom')}; DRAUSSEN = {'J0', 'J1', 'X0', 'T0', 'T1', 'T2'}
for k, z in Z.items():
    if not z.get('w'): continue
    t0, t1 = max(0, z['a'] - .1), z['b'] + .12; x = rand(spur[z['wer']][int(t0*SR):int(t1*SR)].astype('f8'), .01, .05); o = ort(z['a'])
    if z['wer'] == 'funk': y, pan = hall(tele(x), .25, 2500, .08), .1
    elif k in DRAUSSEN: y, pan = hall(wand(x), .5, 2200, .14)*1.1, .12
    else: y, pan = hall(x, *RAUM[o]), 0
    leg(st, t0, y, dict(S1=1.6, S0=1.15, S2=1.15, S3=1.25, S19=1.25, J9=1.15).get(k, 1), pan)   # draussen gegen den Sturm etwas lauter
W = lambda t: next(i for i, w in enumerate(Z['S8']['w']) if w['t'].startswith(t)); sw = Z['S8']['w']   # Echo: dieselbe Aufnahme, zerhackt
def echo():
    for t, wort in zip((.35, 2.35, 4.35), ('Dreiundzwanzig', 'Null', 'Zwei')):
        i = W(wort); x = tele(spur['spaet'][int((sw[i]['a'] - .06)*SR):int((sw[i+2 if wort != 'Zwei' else i+1]['b'] + .04)*SR)].astype('f8')); s = zeit(len(x)/SR)[:len(x)]; x = x[:len(s)]
        x *= .72 + .28*np.sign(np.sin(2*np.pi*11*s + t)); leg(st, a('ECHO', t), hall(rand(x), .4, 2500, .15), .95, .15)
echo()
huelle = np.abs(st.mean(1)); m = int(.02*SR); h = huelle[:N//m*m].reshape(-1, m).max(1); h = np.convolve(h, np.hanning(17)/np.hanning(17).sum(), 'same'); duck = (1 - .72*np.clip(np.interp(np.arange(N), np.arange(len(h))*m, h)/.07, 0, 1)).astype('f4')
# ---- Sturm: zwei Lagen mit verschiedenen Laengen, damit sich nichts hoerbar wiederholt
x = sf.read(datei("sturm"))[0]; x /= np.sqrt((x**2).mean())
def lage(x, start, lang):
    y = np.roll(x, -int(start*SR), 0)[:int(lang*SR)]; f = int(2*SR); u = np.sqrt(np.linspace(0, 1, f))[:, None]; s = y[:-f].copy(); s[:f] = s[:f]*u + y[-f:]*u[::-1]; return np.tile(s, (int(np.ceil(N/len(s))), 1))[:N]
wind = .7*lage(x, 0, 22) + .6*lage(x, 9.3, 17.4)[:, ::-1]; boe = kurve([(t, .8 + .35*R.random()) for t in np.arange(0, D + 4, 3.7)], 1.5)
hell = stufen([(t, h) for t, _, h, _ in ORT]); dumpf = stufen([(t, d) for t, _, _, d in ORT], .12)*kurve([(0, 0), (a('E0', -1.2), .2), (a('E0', -.7), 1), (D, 1)])
raum = ((filt(wind, 60)*hell[:, None]*.055 + filt(filt(wind, 40), None, 420)*dumpf[:, None]*.052)*boe[:, None]).astype('f4'); del wind
def bett(n, abschnitte, g, pan=0, hi=None):   # Dauergeraeusch in Abschnitten, jeder beginnt an anderer Stelle
    x = auf(n); x = x/np.sqrt((x**2).mean()); x = filt(x, 60, hi)
    for i, (t0, t1) in enumerate(abschnitte): y = np.roll(np.tile(x, int((t1 - t0)*SR/len(x)) + 1), -int(i*3.1*SR))[:int((t1 - t0)*SR)]; leg(raum, t0, rand(y, .3, .3), g, pan)
bett('ofen', [(a('RUHE'), a('TREPPE1')), (a('AMFUNK'), a('SPUREN')), (a('OFEN'), a('ERSTARRT')), (a('TOMALLEIN'), a('AUS'))], .0042, -.3)
bett('rauschen', [(a('AMFUNK', .8), a('RAUSCH')), (a('S8', -.7), a('S9', -.1)), (a('S10', .1), a('VIER'))], .006, .2, 5000); bett('rauschen', [(a('RAUSCH'), a('RAUSCH', 1.9)), (a('PFIFF', .1), a('PFIFF', 1.0)), (a('ECHO'), a('ECHO', 5.9))], .017, .2)
# ---- Uhr
def ticken(t0, t1, schritt, g):
    for i, t in enumerate(np.arange(t0, t1, schritt)): im(t, TICK[(i*5 + i//6) % 6], g*(1 if i % 2 else .78), -.35)
ticken(a('E0', .2), a('SCHLAG14'), 2.0, .020); ticken(a('UHRSTELL', 2.6), a('SPRUNG1'), 1, .028); ticken(a('AMFUNK', .4), a('SPUREN'), 1, .026); ticken(a('WARTEN'), a('ATMET'), 1, .035); ticken(a('REIN6', 2.0), a('RENN7'), 1, .034); ticken(a('OFEN'), a('VIER'), 1, .028); ticken(a('REIN9', 1), a('SCHLAG94'), 2.0, .022); ticken(a('TOMALLEIN'), a('AUS'), 1, .026)
gong = auf('uhrschlag'); tief = tempo(gong, .74)
for i, k in enumerate(('SCHLAG11', 'SCHLAG12', 'SCHLAG13', 'SCHLAG14', 'SCHLAG91', 'SCHLAG92', 'SCHLAG93', 'SCHLAG94')): im(a(k, .1), tief, .30 + .04*(i % 4), -.2, 'schacht')
for i in range(3): im(a('SCHLAG3', .15 + 1.15*i), rand(gong[:int(2.6*SR)], .002, .5), .24, -.2)
# ---- Klopfen: immer dieselben drei Schlaege
def klopf(t0, g): [im(t0 + o, SCHLAG1, g*v, .1, 'lampe') or leg(fx, t0 + o, wumm(58, .5), g*.35) for o, v in ((.15, .9), (.85, .95), (1.55, 1))]
def wumm(f=42, d=1.8, hart=.25): t = zeit(d); return rand(np.sin(2*np.pi*(f*t + 30*(1 - np.exp(-t*22))/22))*np.exp(-t*4.5/d) + hart*filt(R.standard_normal(len(t))*np.exp(-t*30), 60, 900))
klopf(a('KLOPF1', .1), .62); klopf(a('DREI6'), .60); klopf(a('DREI8'), .66); klopf(a('DREI10'), .46)
# ---- Tueren, Riegel, Wellen
rie, zu, offen, klinke = auf('riegel', .2), auf('tuer_zu', .02), auf('tuer_auf', .3), auf('klinke', .3); welle = auf('welle', .4, stereo=True)
for k, d in (('RIEGEL1', .35), ('RIEGEL2', .7), ('RAUS6', .1), ('ZU7', .9), ('RIEGEL9', .3)): im(a(k, d), rie, .30, .1)
for k, d in (('REIN1', .1), ('GIBTNACH', .7), ('RAUS6', 1.35), ('REIN6', .8), ('REIN9', .1)): im(a(k, d), offen, .17, .15)
for k, d, g in (('SCHLAG14', .25, .62), ('RAUS6', 2.7, .5), ('REIN6', 1.95, .5), ('SCHLAG94', .25, .66)): im(a(k, d), zu, g, .1, 'lampe'); leg(fx, a(k, d), wumm(40, 1.6), g*.6)
im(a('RUETTEL', .1), klinke, .22, .1); im(a('REIN6', .35), klinke[int(.95*SR):], .16, .1)
schl = filt(rie, 900); im(a('ZU7', 2.3), tempo(schl, 1.7), .12, .1)   # Schluessel dreht
leg(fx, a('WELLE1', .15), filt(welle, None, 1800), .60); leg(fx, a('WELLE9', .15), filt(welle, None, 1800), .60); leg(fx, a('WELLE6', .1), welle, .80); leg(fx, a('STEGLEER', 1.4), filt(tempo(welle.mean(1), .85), None, 2500), .30, .4); leg(fx, a('GEHT10', 1.6), filt(tempo(welle.mean(1), .8), None, 2200), .26, -.4)
sch = auf('schrei'); leg(fx, a('WELLE1', .55), wand(sch), .34, .1); leg(fx, a('WELLE9', .55), wand(tempo(sch, .72)), .38, .1)
# ---- Schritte: jeder Fussaufsatz einzeln
def schritte(k, zs, art, g, pan=0):
    L = HOLZ if art == 'h' else EISEN
    for t in zs: nr[0] += 1; x = L[nr[0] % len(L)]; im(a(k, t), tempo(x, .95 + .1*R.random()) if art != 's' else x, g*(.85 + .3*R.random()), pan)
def socken(k, zs, g): [im(a(k, t), filt(HOLZ[(i*2) % 5], None, 380), g) for i, t in enumerate(zs)]
schritte('REIN1', (.7, 1.15, 1.75), 'h', .13); schritte('LOS1', (.5, 1.05, 1.6), 'h', .11, -.1); schritte('GEHT1', (.3, .9, 1.5, 2.1), 'h', .12, .1); schritte('GIBTNACH', (1.4,), 'h', .1); schritte('RUHE', (.6, 1.3, 2.0), 'h', .09)
schritte('TREPPE1', np.arange(.35, 6.3, .74), 'e', .13); schritte('AMFUNK', (.3, .9), 'h', .09); schritte('HOCH5', np.arange(.3, 4.6, .82), 'e', .11); schritte('RUNTER', (.4, 1.2, 2.0, 2.8), 'e', .11)
im(a('SCHRITTE', .35), auf('rennen_eisen'), .42, .2); schritte('RENNT', np.arange(.1, 1.9, .3), 'e', .17); schritte('RAUS6', (.75, 1.05, 1.95, 2.25), 'h', .15); schritte('WEICHT', (.4, 1.1, 1.8), 'h', .13); schritte('LEER6', (.5, 1.3), 'h', .1)
schritte('ZU7', (3.0, 3.35, 3.7, 4.05), 'h', .13); schritte('RENN7', np.arange(.15, 4.4, .36), 'e', .15); socken('OFEN', (.3, .9), .16); socken('REIN9', (1.2, 1.8), .14); schritte('REIN9', (1.5, 2.1, 2.7), 'h', .12); socken('LOS9', (.5, 1.05, 1.6), .15); socken('GEHT9', (.3, .9, 1.5, 2.1), .16); socken('GEHT10', (.4, 1.2, 2.0, 2.8, 3.6), .2); schritte('TOMALLEIN', (.4, 1.0, 1.7), 'h', .10)
# ---- Gegenstaende
buch = auf('buch', .3); bzu, blatt = auf('buch', 5.2), auf('buch', 3.7, 4.9); fed = auf('feder', .4, 6.7); reiss, brand = auf('reissen_brennen', .4, 1.0), auf('reissen_brennen', 1.75)
im(a('AUFSCHLAG', .3), auf('buch', .9, 3.6), .20); im(a('LIES1', .1), blatt, .08); im(a('BLICKBUCH', .2), blatt, .10); im(a('LISTE', .4), auf('buch', .9, 5.1), .17); im(a('NIMMT', .3), blatt, .12); im(a('TOMBUCH', .4), auf('buch', .9, 3.6), .20); im(a('SEITE10', .9), tempo(blatt, .8), .05)
for k, d, v, l, g in (('SCHREIB1', .7, 0, 3.6, .13), ('SCHRIFT', 1.2, 1.2, 3.8, .13), ('NIMMT', 1.0, .4, 2.6, .12), ('WARNT', .5, 2.0, 2.9, .13), ('SCHREIB9', .7, 0, 3.6, .13)): im(a(k, d), rand(fed[int(v*SR):int((v + l)*SR)], .02, .1), g)
for t in (a('ZU1', .4), a('NIMMTBILD', .5)): im(t, bzu, .30)
im(a('ZU1', 1.35), TICK[1], .10); im(a('UHRSTELL', 1.0), tempo(TICK[2], .8), .07, -.2); im(a('UHRSTELL', 1.8), TICK[4], .07, -.2); im(a('BILD', 1.5), TICK[0], .12); im(a('NIMMTBILD', 1.9), blatt, .10)
im(a('SICHERUNG', 1.2), auf('schalter', .15), .38); im(a('LINSE', .2), auf('linse'), .16, 0, 'lampe'); im(a('SPRUNG1', .25), tempo(TICK[2], .6), .40, -.2); im(a('SPRUNG1', .8), auf('strom_aus', .25), .30); im(a('AMFUNK', 1.5), auf('schalter', .25, .8), .05, .2); im(a('NIMMT', 3.6), auf('schalter', .25, .8), .05, .2)
im(a('TASSE', 1.4), rand(tempo(SCHLAG1, 1.9)[:int(.25*SR)]), .10); pf = auf('pfeifen', .4); im(a('PFIFF', .05), pf, .25, .3); im(a('KLIRR', .05), auf('tasse', .28), .44, -.1); im(a('KNARR', .2), auf('eisen_knarrt', .35), .30, .2, 'schacht')
im(a('JACKE', .6), filt(blatt, None, 1500), .12); im(a('FOTO', .5), blatt, .07); im(a('STIEFEL', .9), HOLZ[1], .10); im(a('STIEFEL', 1.7), HOLZ[4], .11); im(a('OFEN', 1.6), reiss, .34); im(a('BRENNT', .3), brand, .30, 0, 'stube'); im(a('FOTO8', .4), blatt, .05); im(a('DREHFOTO', .5), blatt, .07)
im(a('VIER', .3), tempo(TICK[2], .5), .5, -.2); im(a('RAUS6', .4), filt(blatt, None, 1200), .1)
z = zeit(.16); im(a('TROPFEN', 1.3), np.sin(2*np.pi*np.cumsum(560 + 900*np.exp(-((z - .03)/.02)**2))/SR)*np.exp(-z*36), .11, 0, 'lampe')
# ---- Musik: tiefer Dauerton, Streicher, Lenes vier Toene
def streich(fs, d, an, ab, hi=2600, zit=.004):
    t = zeit(d); y = np.zeros((len(t), 2))
    for i, f in enumerate(fs):
        for s in (0, 1): ph = 2*np.pi*np.cumsum(f*(1 + zit*np.sin(2*np.pi*(4.6 + i*.37 + s*.2)*t + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.25 for h in range(1, 8))
    return filt(y*(np.clip(t/an, 0, 1)**1.6*np.clip((d - t)/ab, 0, 1))[:, None], 110, hi)/len(fs)
def spann(von, bis, fs, g, an=1.2, ab=1.2, hi=2400, zit=.004): leg(mus, von, streich(fs, bis - von, an, ab, hi, zit), g)
T = np.arange(N, dtype='f4')/SR
stk = kurve([(0, .2), (a('E0'), .5), (a('WELLE1'), 1.1), (a('REIN1'), .7), (a('SCHLAG11'), 1), (a('J4'), .6), (a('SCHLAG13'), .9), (a('SCHLAG14'), 1.2), (a('STEGLEER'), .8), (a('RUHE'), .15), (a('J10'), .15), (a('SCHRIFT'), .6), (a('SPRUNG1'), 1.2), (a('TREPPE1'), .8), (a('LINSE'), .6), (a('AMFUNK'), .35), (a('F2'), .7), (a('STILLE1'), 1.0), (a('RIEGEL2'), .7), (a('J19'), .3), (a('WARTEN'), .7), (a('ATMET'), .1), (a('PFIFF', -.05), .1), (a('PFIFF'), 1.2), (a('SPUREN'), .9), (a('FOTO'), .5), (a('RUNTER'), .9), (a('RENNT'), 1.4), (a('S0'), .6), (a('DREI6', -.6), .15), (a('DREI6'), 1.3), (a('WELLE6'), 1.4), (a('LEER6'), .6), (a('RENN7'), 1.2), (a('S2'), .7), (a('S3'), 1), (a('ROT'), .9), (a('S4'), .5), (a('SCHLAG3'), .9), (a('FOTO8'), .5), (a('LISTE'), .9), (a('S8'), .6), (a('TROPFEN'), .8), (a('ERSTARRT'), .4), (a('ECHO'), .8), (a('S10'), 1.4), (a('VIER'), .1), (a('DREI8', -.05), .1), (a('DREI8'), 1.4), (a('WELLE9'), 1.1), (a('STILL9'), .3), (a('REIN9'), .7), (a('SCHLAG91'), 1), (a('S14'), .7), (a('SCHLAG92'), 1), (a('S16'), .5), (a('LANGE'), .2), (a('SCHLAG93'), .7), (a('SCHLAG94'), 1.1), (a('DREI10'), .9), (a('ERKENNT'), .6), (a('LICHT10'), .25), (a('S19'), .15), (a('TOMALLEIN'), .3), (a('SEITE10'), .8), (a('AUS', -.05), 1.5), (a('AUS'), 0), (D, 0)], .15)
for s in (0, 1): mus[:, s] += np.tanh(.8*sum(np.sin(2*np.pi*(f*T % 1)*(1) + s*1.7 + 2.0*np.sin(2*np.pi*v*T + s))*g for f, v, g in ((36.71, .05, 1), (55, .07, .6), (73.42, .09, .55), (110, .06, .16), (146.83, .11, .07))))*stk*.040
LENE = (587.33, 698.46, 880.0, 783.99)   # d f a g: vollstaendig erst nach "Zum Fruehstueck, Lene."
def glocke(f, d=3.2): t = zeit(d); return rand(sum(np.sin(2*np.pi*f*h*t)*v*np.exp(-t*k) for h, v, k in ((1, 1, 1.7), (2, .22, 3), (3.01, .10, 5), (.5, .18, 1.4))), .006, .3)
def lene(t, n, schritt, g): [leg(mus, t + i*schritt, hall(glocke(f), 2.2, 4200, .35), g, (-.15, .1, .2, 0)[i]) for i, f in enumerate(LENE[:n])]
lene(a('BILD', 2.0), 2, .8, .040); lene(e('S7', .15), 2, .8, .034); lene(a('LANGE', .6), 3, 1.1, .042); lene(a('NIMMTBILD', 1.2), 3, .8, .036); lene(e('S19', .25), 4, .95, .062)
spann(a('LICHT10', .3), a('TOMALLEIN', 1.2), (146.83, 220, 293.66), .030, 1.8, 1.6, 1800, .002)
spann(a('RINGEN'), a('REIN1', .3), (146.8, 155.6, 220), .040); spann(a('J8'), a('J9'), (110, 116.5, 164.8), .038); spann(a('SCHRIFT', 3.5), e('J13', .4), (146.8, 155.6, 233), .034); spann(a('FINGER'), a('SPRUNG1', .3), (138.6, 146.8, 207.7, 220), .042, 2.5, .2)
spann(e('F2', -.3), a('F3', .8), (87.3, 92.5, 130.8), .055, 1.0, 1.2, 1700); spann(e('J18'), a('RAUSCH'), (110, 116.5, 174.6), .034); spann(a('PFIFF', .03), a('PFIFF', 1.3), (311, 330, 466), .045, .03, .5, 4500, .008); spann(a('KNARR'), a('SPUREN', .5), (98, 103.8, 146.8), .042)
spann(a('SPUREN'), a('ENDE5'), (110, 116.5, 164.8), .034, 3, 1.5); spann(e('J25', -.3), a('RUNTER', 1.5), (92.5, 98, 138.6), .04); spann(a('SCHRITTE', .3), a('RAUS6', .4), (233, 247, 311, 330), .060, .15, .3, 4200, .008)
spann(a('DREI6', .15), a('X0', .3), (146.8, 155.6, 220, 233), .055, .05, .9, 3000); spann(e('S1'), a('REIN6', .9), (155.6, 164.8, 233, 247), .055, 1.2, .3, 3400); spann(a('DREHT7'), a('STIEFEL', .8), (207.7, 220, 311), .048, .6, 1.2, 3000); spann(a('ROT'), a('OFEN'), (92.5, 138.6, 196), .044)
spann(a('LISTE', .8), e('S6'), (87.3, 92.5, 130.8, 138.6), .050, 2.5, 1.2, 2000); spann(a('TROPFEN', 1.4), a('ECHO', .6), (220, 233, 329.6), .042, .8, 1.5, 3200, .006); spann(a('ECHO', 3), a('VIER', .25), (146.8, 155.6, 220, 233, 311), .060, 4, .08, 3800, .007)
spann(a('DREI8', .15), a('S11', 1), (146.8, 155.6, 220), .050, .05, 1.2); spann(a('T2'), a('STILL9', .4), (146.8, 155.6, 220, 233), .045, 2.5, .5); spann(a('SCHLAG94', .3), a('DREI10', .3), (110, 146.8, 164.8), .042); spann(a('ERKENNT', .2), a('GEHT10', 2.5), (98, 146.8, 155.6), .044, 1.2, 2); spann(a('SEITE10', .8), a('AUS', .02), (110, 116.5, 164.8, 233, 247), .065, 3.6, .03, 3600, .006)
for t, g in ((a('KLOPF1', .25), .3), (a('SPRUNG1', .8), .4), (e('F2', -.1), .35), (a('PFIFF'), .3), (a('SCHRITTE', .3), .35), (a('DREI6', .15), .4), (a('DREHT7', .5), .35), (a('LISTE', 2.6), .35), (a('TROPFEN', 1.3), .3), (a('DREI8', .15), .45), (a('ERKENNT', .6), .35), (a('AUS'), .55)): leg(fx, t, wumm(37, 2.4, .15), g*.75)
def herz(h0, h1, g0, g1, s0, s1):
    t = h0
    while t < h1:
        u = (t - h0)/(h1 - h0); y = zeit(.22); x = rand(np.sin(2*np.pi*(52*y + 1.2*(1 - np.exp(-y*30))))*np.exp(-y*17)); [leg(fx, t + o, x, g*(g0 + (g1 - g0)*u)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*u
herz(a('WARTEN', 1.5), a('ATMET'), .10, .26, 1.05, .8); herz(a('SPUREN', 1), a('ENDE5'), .12, .24, 1, .8); herz(a('STILL9'), a('SIEHT9', 1), .22, .16, .85, 1.1); herz(a('SEITE10', .5), a('AUS'), .12, .32, 1, .62)
# ---- Mischung
d2 = (duck*stufen([(0, 1), (a('WEICHT', 2.0), .55), (e('S1', .1), 1)], .3))[:, None]; rest = mus*d2 + raum*(.42 + .58*d2) + fx*(.5 + .5*d2)
i = int(a('AUS')*SR); rest[i:] *= kurve([(0, 1), (a('AUS'), 1), (a('AUS', 2.6), 0), (D, 0)], .1)[i:, None]
m = filt(st*1.0 + rest, 28); m = np.tanh(m*1.4)/1.4; sf.write(B + '/roh.wav', (m/max(1, np.abs(m).max())).astype('f4'), SR, subtype='FLOAT')
print('Spitze %.2f, Rest %.1f dB' % (np.abs(m).max(), q(rest))); print('Sekunden-Pegel je Ort:', {o: round(np.median([q(raum[int(t*SR):int((t + 1)*SR)]) for t in np.arange(1, D - 8) if ort(t) == o]), 1) for o in RAUM})
sb = lambda x: filt(x.mean(1), 300, 4000); s1, s2 = sb(st), sb(rest); g = lambda x, z: q(x[int(z['a']*SR):int(z['b']*SR)]); print('Abstand Stimme dB:', ' '.join(f"{k}:{g(s1, z) - g(s2, z):.0f}" for k, z in Z.items() if z.get('w')))
