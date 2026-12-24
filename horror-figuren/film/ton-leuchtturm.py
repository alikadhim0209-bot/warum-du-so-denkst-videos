"""Ton fuer "Das Logbuch": Stimmen + Geraeusche aus der privaten Klang-Sammlung (nicht in diesem Repo) + selbst erzeugte Musik.
python3 ton-leuchtturm.py <build> <klaenge-ordner> -> roh.wav   (braucht spur_*.wav aus plan.py und leuchtturm-schritte.json aus schritte-leuchtturm.js)"""
import json, os, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
B, KL = sys.argv[1], sys.argv[2]; H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; P = json.load(open(H + '/leuchtturm-plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); DA = P['dauer']; N = int(DA*SR); T = np.arange(N, dtype=np.float32)/SR; R = np.random.default_rng(28)
D = lambda k, d=0.: Z[k]['a'] + d; E = lambda k, d=0.: Z[k]['b'] + d; W = lambda k, i: Z[k]['w'][min(i, len(Z[k]['w']) - 1)]['a']
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x.astype(np.float32)
zeit = lambda d: np.arange(int(d*SR))/SR
rausch = lambda d: R.standard_normal(int(d*SR))
def stufen(p, gl=.05):   # Treppenkurve [(t, wert)], kurz geglaettet
    y = np.zeros(N, np.float32)
    for (t, v), (t2, _) in zip(p, p[1:] + [(DA, 0)]): y[int(t*SR):int(t2*SR)] = v
    n = int(gl*SR); c = np.cumsum(np.pad(y, (n, n), 'edge'), dtype=np.float64); return ((c[2*n:] - c[:-2*n])/(2*n))[:N].astype(np.float32)
def kurve(p): p = np.array(p, float); return np.interp(T, p[:, 0], p[:, 1]).astype(np.float32)
_c = {}
def kl(n):
    if n not in _c:
        x, sr = sf.read(f'{KL}/{n}.ogg'); assert sr == SR, n; x = x if x.ndim > 1 else np.stack([x, x], 1); _c[n] = (x/np.abs(x).max()).astype(np.float32)
    return _c[n]
leer = lambda n=N: np.zeros((n, 2), np.float32); fx = leer(); mus = leer(); bett = leer()
def leg(t, x, g=1., pan=0., ziel=None):
    ziel = fx if ziel is None else ziel; x = x if x.ndim > 1 else np.stack([x, x], 1); i = int(t*SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, len(ziel) - i)]; ziel[i:i+len(x)] += x*g*np.array([min(1, 1 - pan), min(1, 1 + pan)])
def hall(x, d=1.2, hell=3500, g=.3, tief=150):
    x = x if x.ndim > 1 else np.stack([x, x], 1); h = np.stack([filt(rausch(d)*np.exp(-zeit(d)*6.9/d), tief, hell) for _ in (0, 1)], 1); h /= np.sqrt((h**2).sum(0)); x = np.pad(x, ((0, int(d*SR)), (0, 0)))
    return x + g*np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)
def tonh(x, f): a = int(round(100/f)); return resample_poly(x, a, 100, axis=0)   # f>1 hoeher, f<1 tiefer
def st_(n, a=0., d=None, ein=.004, aus=.06, f=1.):   # Stueck aus einem Geraeusch
    x = kl(n)[int(a*SR):None if d is None else int((a + d)*SR)].copy(); x = tonh(x, f) if f != 1 else x; e, u = int(ein*SR), min(len(x), int(aus*SR)); x[:e] *= np.linspace(0, 1, e)[:, None]; x[-u:] *= np.linspace(1, 0, u)[:, None]; return x
def an(t, n, auf, g, pan=0., d=None, f=1., hi=None, vor=None, hl=None, aus=.08, lo=None):   # Geraeusch so legen, dass sein Einschlag (auf, s) genau bei t liegt
    vor = min(auf, .5) if vor is None else min(auf, vor); x = st_(n, auf - vor, None if d is None else d + vor, .01, aus, f)
    if hi or lo: x = filt(x, lo, hi)
    leg(t - vor/f, hall(x, *hl) if hl else x, g, pan)
def schlag(f=46, d=1.6, hart=.3): t = zeit(d); return hall(np.sin(2*np.pi*(f*t + 34*(1 - np.exp(-t*22))/22))*np.exp(-t*3.2) + hart*filt(rausch(d)*np.exp(-t*26), 60, 1200), 1.4, 1800, .3)

# ---- Orte: wo ist die Kamera, ist die Tuer offen
orte = []
for t, o in SZ:
    if not orte or orte[-1][1] != o: orte.append((max(0, t), o))
ORT = lambda t: [o for a, o in orte if a <= t + .02][-1]
im = {o: stufen([(t, 1. if q == o else 0.) for t, q in orte], .03) for o in ('stube', 'steg', 'schacht', 'lampe', 'schwarz')}
auf = kurve([[0, 0], [D('REIN1', .05), 0], [D('REIN1', .5), 1], [D('SCHLAG14', .30), 1], [D('SCHLAG14', .54), 0], [D('GIBTNACH', .9), 0], [D('GIBTNACH', 1.4), .5], [D('RUHE', -.6), .5], [D('RUHE', -.55), 0], [D('LEER6'), 1], [D('ZU7', -.05), 1], [D('ZU7'), 0], [D('REIN9', .05), 0], [D('REIN9', .5), 1], [D('SCHLAG94', .30), 1], [D('SCHLAG94', .54), 0], [DA, 0]])
ende = D('AUS', .25)

# ---- Stimmen
def spur(n): x = sf.read(f'{B}/spur_{n}.wav', dtype='float32')[0]; x = x if x.ndim == 1 else x.mean(1); return np.pad(x[:N], (0, max(0, N - len(x))))
S = {n: spur(n) for n in ('enno', 'jette1', 'spaet', 'tom', 'xtom', 'funk')}
tuer = lambda x: filt(x, 110, 780, 2)*1.9 + filt(x, 1500, 3200)*.10   # durch die schwere Tuer
raum = {'stube': (.35, 3800, .10), 'steg': (.25, 2500, .03), 'schacht': (2.3, 3000, .34), 'lampe': (1.1, 4500, .20)}; PAN = dict(enno=.06, jette1=-.04, spaet=-.03, tom=.08, xtom=0, funk=.10); st = leer()
for k, z in Z.items():   # Zeile fuer Zeile: Raumklang nach Kamera-Ort, hinter der Tuer gedaempft
    if not z.get('w'): continue
    i0, i1 = max(0, int((z['a'] - .12)*SR)), min(N, int((z['b'] + .25)*SR)); n = max(S, key=lambda q: float((S[q][i0:i1]**2).sum())); x = S[n][i0:i1]
    if n == 'funk': y = np.tanh(filt(x, 420, 2900, 4)*4)*.34; leg(i0/SR, np.stack([y]*2, 1), 1, PAN[n], st); continue
    if k in ('X0', 'T0'): leg(i0/SR, hall(tuer(x), .5, 1200, .12), 1, 0, st); continue
    f = im['stube'][i0:i1] if k in ('J0', 'J1', 'T1', 'T2') else np.zeros(len(x), np.float32)
    for o, (d, h, g) in raum.items():
        q = x*(1 - f)*im[o][i0:i1]
        if np.abs(q).max() > 1e-4: leg(i0/SR, hall(q, d, h, g), 1, PAN[n], st)
    if f.max() > 0: leg(i0/SR, hall(tuer(x*f), .4, 1200, .10), 1, PAN[n], st)
# Echo im Funk: dieselbe Aufnahme, zerhackt, nur die Uhrzeiten
tele = lambda x: np.tanh(filt(x, 480, 2600, 4)*6)*.30
tE = D('ECHO', .45)
for (a, b), t in zip(((W('S8', 7) - .03, W('S8', 10) - .04), (W('S8', 14) - .03, W('S8', 17) - .04), (W('S8', 20) - .03, W('S8', 22) - .04)), (0, 2.05, 4.0)):
    x = tele(S['spaet'][int(a*SR):int(b*SR)]); n = len(x); m = np.repeat(R.random(n//1700 + 1) > .13, 1700)[:n]; m = np.convolve(m, np.ones(200)/200, 'same'); leg(tE + t, np.stack([x*m]*2, 1), 1., .10, st)

# ---- Wetter: mehrere Aufnahmen in wechselnden Stuecken ueberblendet, damit nichts als Schleife hoerbar wird
def bettspur(namen, saat, lg=11., ueb=3.5, dau=DA):
    r = np.random.default_rng(saat); y = leer(int(dau*SR)); t = -2.; k = 0
    while t < dau:
        x = kl(namen[k % len(namen)]); x = x/np.sqrt((x**2).mean()); d = min(len(x)/SR - .1, lg + 4*r.random()); a = r.random()*(len(x)/SR - d); s = x[int(a*SR):int((a + d)*SR)].copy(); u = int(ueb*SR); ra = np.sin(np.linspace(0, np.pi/2, u))[:, None]; s[:u] *= ra; s[-u:] *= ra[::-1]
        if r.random() > .5: s = s[:, ::-1]
        leg(t, s, 1, 0, y); t += d - ueb; k += 1
    return y
wind = bettspur(['turm_sturm', 'wind', 'turm_sturm', 'wind'], 3); meer = bettspur(['brandung_1', 'brandung_3', 'brandung_2', 'brandung_4'], 5); regen = bettspur(['regen_fenster'], 7, 14)
drin = filt(wind + .7*meer, 45, 420)
c = lambda k: k[:, None]
nurfunk = kurve([[0, 1], [D('ECHO', -.2), 1], [D('ECHO', .2), .45], [D('S9'), .6], [D('S10'), 1], [D('RUECKEN'), 1], [DA, 1]])
bett += c(im['steg'])*(wind*.030 + meer*.042) + c(im['stube']*nurfunk)*(drin*.014 + regen*.0050 + c(auf)*(wind*.018 + meer*.020)) + c(im['schacht'])*(filt(wind, 90, 900)*.020) + c(im['lampe'])*(wind*.013 + regen*.011 + filt(meer, None, 900)*.010)
gal = stufen([(0, 0.), (D('GALERIE'), 1.), (D('DREHT7'), .55), (D('STIEFEL'), .0)], .05); bett += c(gal)*(wind*.020 + meer*.016)
for s in np.arange(29.0, 569, 1.0):   # Wanduhr: ein Tick je Sekunde, nur in der Stube; um vier Uhr steht sie
    if ORT(s) == 'stube' and s < ende and not (D('REIN1') < s < D('UHRSTELL', 2.3)) and not (D('VIER', .3) < s < D('SCHLAG94', 2.2)) and not D('FINGER') < s < D('SPRUNG1', .4):
        q = int(s) % 2; laut = 2.4 if D('WARTEN', .3) < s < D('ATMET') else 1.; an(s, 'wanduhr', (1.08, 3.08, 5.08, 7.10)[int(s*7) % 4], .035*laut, .25, .16, (1., .94)[q], 5200)
for a, b, g in ((D('RUHE', -.5), D('SPRUNG1', .4), .030), (D('STUBE4'), D('KNARR'), .022), (D('OFEN'), D('SCHLAG3', 3.5), .085), (D('FOTO8'), D('ECHO'), .022), (D('TOMALLEIN'), ende, .024)):   # Ofen
    x = bettspur(['turm_ofen'], int(a), 9, 1.5, b - a); e = int(.4*SR); x[:e] *= np.linspace(0, 1, e)[:, None]; x[-e:] *= np.linspace(1, 0, e)[:, None]; leg(a, x*.35, g, -.35)
for a, b, g in ((D('OBEN1'), D('SICHERUNG', 1.0), 0), (D('LINSE', .35), D('AMFUNK', -.03), .05), (D('HOCH5', 4.7), D('RUNTER', -.03), .035), (D('GALERIE'), D('OFEN', -.03), .028)):   # Linse dreht
    if g: x = bettspur(['turm_linse'], int(a) + 1, 5, 1., b - a); e = int(.6*SR); x[:e] *= np.linspace(0, 1, e)[:, None]; leg(a, x*.35, g)

# ---- Klopfen: immer dieselben drei Schlaege
HIEB = [D('KLOPF1', .55), D('KLOPF1', 1.35), D('KLOPF1', 2.15), D('J0', -.42), D('J1', -.25), D('J1', 2.2), D('DREI6', .25), D('DREI6', 1.05), D('DREI6', 1.85), D('X0', 1.95), D('WEICHT', .5), D('DREI8', .25), D('DREI8', 1.05), D('DREI8', 1.85), D('T1', -.38), D('T2', -.25), D('DREI10', .2), D('DREI10', 1.0), D('DREI10', 1.8), D('T0', 2.0)]
def hieb(t, g=1.):
    x = st_('faust_tuer_3', .045, .25, .002, .12); y = np.zeros((int(.5*SR), 2)); y[:len(x)] += x; k = st_('faust_tuer_1', .03, .20, .002, .1); y[:len(k)] += k*.5; b = zeit(.4); y[:len(b)] += (np.sin(2*np.pi*(58*b + 1.1*(1 - np.exp(-b*30))))*np.exp(-b*13))[:, None]*.8
    q = filt(rausch(.16)*np.exp(-zeit(.16)*30), 1200, 4200); y[int(.02*SR):int(.02*SR) + len(q)] += q[:, None]*.10   # Riegel klirrt mit
    leg(t - .004, hall(y, .9, 2200, .22), g)
gross = {D(k, d) for k in ('KLOPF1', 'DREI6', 'DREI8', 'DREI10') for d in (.25, .55, 1.35, 2.15, 1.05, 1.85, .2, 1.0, 1.8)}
for t in HIEB: hieb(t, .52 if any(abs(t - g) < .001 for g in gross) else .26)
# ---- Uhrschlag, unnatuerlich langsam
def glocke(t, g=.40): an(t, 'turm_uhrschlag', .02, g, .15, None, .84, 5000, .02, (2.2, 2600, .25)); leg(t, schlag(41, 1.8, 0), .16)
for k in ('SCHLAG11', 'SCHLAG12', 'SCHLAG13', 'SCHLAG14', 'SCHLAG91', 'SCHLAG92', 'SCHLAG93', 'SCHLAG94'): glocke(D(k, .06))
for d in (.15, 1.35, 2.55): glocke(D('SCHLAG3', d), .32)
# ---- Tueren, Riegel, Klinke
def zu(t, g=.75): an(t, 'turm_tuer_zu', .14, g, 0, None, 1, None, None, (1.3, 2500, .2)); an(t, 'tuer_knallt', .54, g*.45, 0, .8, .85, None, .02); leg(t, schlag(44, 1.6, .5), .42)
zu(D('SCHLAG14', .54)); zu(D('SCHLAG94', .54)); zu(D('RAUS6', 2.42), .65)
for k in ('REIN1', 'REIN9'): an(D(k, .05), 'turm_tuer_auf', .40, .30, 0, 1.2, 1, None, .1); an(D(k, .58), 'tuer_zu', .40, .20, -.2, .35, .8, 900, .02)
an(D('GIBTNACH', .9), 'turm_tuer_auf', .40, .30, 0, 1.6, .92, None, .1); an(D('RAUS6', .1), 'turm_tuer_auf', .40, .32, 0, 1.1, 1.05, None, .05); an(D('REIN6', .92), 'turm_tuer_auf', .40, .28, 0, 1.5, .9, None, .1)
for k in ('RIEGEL1', 'RIEGEL9'): an(D(k, .48), 'turm_riegel', .30, .42, .1, .85, 1, None, .06)
for k, d in (('RIEGEL2', .5), ('ZU7', .5)): an(D(k, d), 'riegel_1', .30, .22, .1, .3, 1); an(D(k, d + .5), 'turm_riegel', .88, .40, .1, .6, 1, None, .1)
an(D('RAUS6', -.55), 'turm_riegel', .30, .40, .1, .8, 1.1, None, .05)
an(D('ZU7', 2.1), 'schluessel_dreht', .2, .28, .1, .9); an(D('ZU7', 3.25), 'schluesselbund_1', .1, .16, .1, .5)
def ruett(a, b, g=.34): x = st_('klinke_ruettelt', .90, min(2.3, b - a), .01, .08); leg(a, x, g, .1)
ruett(D('RUETTEL', .1), D('J8', -.05)); ruett(W('J8', 1), W('J8', 4), .14); ruett(W('J8', 4), D('GIBTNACH', .8), .22); an(D('GIBTNACH', .85), 'turm_klinke', 1.36, .3, .1, .4)
an(D('REIN6', .5), 'turm_klinke', 1.36, .34, .1, .6, 1, None, .15); an(D('TOMALLEIN', .1), 'turm_klinke', 1.36, .26, .1, .9, 1, None, .1)
an(D('ZURUECK'), 'turm_eisen_knarrt', .54, .05, -.4, 1.4)
# ---- Welle, Schrei
for k in ('WELLE1', 'WELLE6', 'WELLE9'): an(D(k, .55 if k != 'WELLE6' else .45), 'turm_welle', .80, .85, .2, None, 1, None, .8); leg(D(k, .5), schlag(38, 2.0, .6), .40)
an(D('WELLE1', .75), 'turm_schrei', .46, .30, .2, 1.2, 1, 4200, .3, (.8, 2500, .15)); an(D('WELLE6', .65), 'turm_schrei', .98, .28, .1, 1.0, 1.04, 4200, .15); an(D('WELLE9', .75), 'turm_schrei', .46, .28, .2, 1.2, .66, 3200, .3, (.8, 2500, .15))
# ---- Schritte: jeder Fuss einzeln, genau beim Aufsetzen
HOLZ = [('turm_schritt_holz', q) for q in (1.10, 2.04, 2.92, 4.86, 6.84)]; EISEN = [('turm_schritt_eisen', q) for q in (.90, 1.70, 3.22, 4.02, 4.76, 5.52)]; k0, letzt = 0, -1
for t, wer, ort, x, z in sorted(json.load(open(H + '/leuchtturm-schritte.json'))):
    if t - letzt < .10: continue
    letzt = t; k0 += 1; v = .85 + .3*R.random(); f = float(np.round(.94 + .12*R.random(), 2)); pan = float(np.clip(x*.25, -.4, .4)); weg = np.clip(1 - max(0, abs(z) - 2.5)*.12, .35, 1)
    if wer == 'a' and t > D('STIEFEL'):   # auf Socken: weich und leise
        y = filt(st_(*HOLZ[k0 % 5], .22, .004, .1, f), 50, 480); leg(t - .01, y, .26*v*weg, pan); y = st_('stoff', (.12, .82, 1.20, 1.52)[k0 % 4], .10, .01, .06); leg(t, y, .022, pan); continue
    n, q = (EISEN if ort in ('schacht', 'lampe') else HOLZ)[k0 % 5]; y = st_(n, q - .03, .42, .004, .15, f); leg(t - .03, hall(y, 1.8, 2600, .22) if ort == 'schacht' else y, (.21 if ort in ('schacht', 'lampe') else .24)*v*weg, pan)
    if ort == 'steg' or (wer != 'e' and D('REIN1') < t < D('REIN1', 3)): y = filt(st_('turm_welle', 1.6 + .2*(k0 % 5), .14, .02, .1), 1200, 7000); leg(t, y, .10, pan)   # Naesse
# die unsichtbaren Schritte, dicht vorbei nach oben (SCHRITTE)
x = st_('turm_rennen_eisen', 0, 3.1, .05, .6); u = np.linspace(0, 1, len(x))[:, None]; x = x*np.interp(u, [0, .45, 1], [.25, 1, .12]); x = x*np.concatenate([np.interp(u, [0, .45, 1], [1, .7, .25]), np.interp(u, [0, .45, 1], [.25, .7, 1])], 1); leg(D('SCHRITTE', .15), hall(x, 2.2, 3000, .3), .60)
an(D('SCHRITTE', 1.45), 'stoff', .82, .10, 0, .5)
for t, g in ((D('TREPPE1', .8), .05), (D('SPUREN', .9), .06), (D('RUNTER', .8), .06), (D('RENNT', .1), .13), (D('RAUS6', 3.0), .12), (D('RENN7', .4), .10)): an(t, 'atem_frau', .36, g, 0, 1.6, 1, None, .2)
# ---- Dinge
def feder(a, b, g=.11, s=.5): x = st_('turm_feder', s, min(b - a, 6.4), .05, .12); leg(a, x, g, .1)
feder(D('SCHREIB1', .5), D('SCHREIB1', 4.9)); feder(D('SCHRIFT', .6), D('SCHRIFT', 3.8), .11, 1.2); feder(D('NIMMT', .7), D('NIMMT', 3.6), .11, 2.2); feder(D('WARNT', .4), D('WARNT', 3.3), .13, .8); feder(D('SCHREIB9', .4), D('SCHREIB9', 4.3), .12, 1.6)
for k in ('SCHREIB1',): pass
an(D('ZU1', .6), 'turm_buch', 5.28, .42, 0, .5, 1, None, .06); an(D('ZU1', 1.22), 'schluesselbund_2', .1, .16, .1, .5)
an(D('LOS9', 1.7), 'papier', .3, .05, 0, .5)
for t in (D('AUFSCHLAG', .75), D('TOMBUCH', .45)): leg(t, st_('turm_buch', .2, 1.6, .05, .4), .20)
for t in (D('LISTE', -.2), D('LISTE', .8)): leg(t, st_('papier', .2 + .4*(t > D('LISTE')), .8, .05, .2), .12)
leg(D('SCHRIFT', 4.1), st_('papier', 1.4, .5, .03, .15), .07); leg(D('BILD', 1.0), st_('papier', .6, .7, .04, .2), .10, -.2); an(D('BILD', 1.9), 'kassettentaste_1', .06, .07, -.2, .15); leg(D('NIMMTBILD', 1.0), st_('papier', 1.0, .8, .04, .2), .13, -.2)
leg(D('DREHFOTO', .5), st_('papier', 2.0, .5, .04, .15), .08); leg(D('FOTO', .5), st_('stoff', .8, .7, .04, .2), .10); leg(D('JACKE', .7), st_('stoff', 1.5, .8, .04, .2), .10); leg(D('SEITE10', .4), st_('papier', .9, .8, .05, .25), .08)
for k in ('GRIFF1', 'GRIFF9'): leg(D(k, .15), st_('stoff', .1, .5, .01, .15), .20)
for k in ('LOS1', 'LOS9'): leg(D(k, .5), st_('stoff', 1.9, .5, .05, .2), .07)
an(D('UHRSTELL', .4), 'kassettentaste_2', .06, .05, .2, .2); an(D('UHRSTELL', 1.3), 'kassettentaste_2', .06, .05, .2, .2); an(D('UHRSTELL', 2.3), 'kassettentaste_2', .06, .08, .2, .2)
for t, g in ((D('SPRUNG1', .35), .30), (D('WARTEN', 4.6), .20), (D('VIER', .35), .36)): an(t, 'turm_schalter', .32, g, .2, .3, .8, 3500, .02); leg(t, schlag(52, 1.0, .2), .22)
an(D('SPRUNG1', .75), 'turm_strom_aus', .52, .30, 0, None, .9, None, .1); leg(D('SPRUNG1', .9), schlag(38, 2.2, .3), .34)
an(D('LINSE', .02), 'turm_schalter', .32, .42, .3, .8, .9, None, .1, (1.1, 4000, .2)); an(D('LINSE', .35), 'turm_strom_aus', .52, .08, .1, 1.0, 1.3)
an(D('TASSE', 1.35), 'tuer_zu', .40, .07, 0, .1, 1.6, 2500, .01); leg(D('TASSE', 1.35), sum(np.sin(2*np.pi*f*zeit(.25))*np.exp(-zeit(.25)*q) for f, q in ((1900, 45), (3120, 60), (860, 40)))*.3, .06)
an(D('KLIRR', .16), 'turm_tasse', .32, .55, .2, None, 1, None, .02)
an(D('KNARR', .35), 'diele_knarrt', .30, .16, .35, None, .8, 2200, .2, (2., 1800, .35)); an(D('KNARR', 1.3), 'turm_eisen_knarrt', .54, .14, .4, 1.2, .9, 2500, .2, (2., 1800, .35))
an(D('WURF', .62), 'stoff', .12, .16, 0, .35, 1.3); an(D('STIEFEL', .05), 'schritt_holz_4', .14, .22, .1, .3, .8); an(D('STIEFEL', .28), 'schritt_holz_3', .05, .18, .1, .3, .8)
an(D('OFEN', .1), 'stahltuer_1', .1, .05, -.2, .8, 1.5)
br = D('BRENNT'); an(br + 1.25, 'turm_reissen_brennen', 2.84, .34, 0, None, 1, None, .3)
if ORT(D('OFEN', -.03)) != 'x': leg(D('OFEN', .35), st_('turm_reissen_brennen', .35, .75, .02, .2), .28)
an(D('TROPFEN', .73), 'wassertropfen_1', .22, .34, 0, 1.2, 1, None, .02); an(D('ERSTARRT', .54), 'kassettentaste_1', .06, .10, 0, .2, .8)
for t in np.concatenate([np.arange(D('REIN1', 3), D('SCHLAG11'), 1.37), np.arange(D('S5'), D('WARNT'), 3.3)]): an(t + .3*R.random(), 'wassertropfen_2', (.42, 2.32, 4.22)[int(t) % 3], .035, .1, .5)
# ---- Funkgeraet
rau = bettspur(['turm_rauschen'], 21, 7, 1.5)*.35
fr = kurve([[0, 0], [D('AMFUNK', .6), 0], [D('AMFUNK', .65), .05], [D('F0', -.1), .05], [D('F0'), .035], [D('STILLE1'), .045], [D('F4'), .035], [E('F4'), .06], [D('RAUSCH', .2), .30], [D('RAUSCH', 1.6), .20], [D('RIEGEL2', -.05), .10], [D('RIEGEL2'), 0], [D('PFIFF', -.01), 0], [D('PFIFF'), .16], [D('KLIRR'), .10], [D('KLIRR', .1), 0], [D('NIMMT', 3.9), 0], [D('S8', -.2), .028], [D('ECHO', -.05), .028], [D('ECHO', .1), .19], [D('ECHO', 5.9), .15], [D('S9', .1), .05], [D('S10', -.1), .06], [D('S10', .3), .16], [D('VIER', .3), .30], [D('VIER', .36), 0], [DA, 0]]); fx += rau*c(fr)
for k, d in (('J15', -.12), ('J16', -.12), ('J17', -.1), ('J18', -.1), ('S8', -.12), ('S10', -.1)): an(D(k, d), 'kassettentaste_1', .06, .10, .1, .12, 1.1); 
for k in ('F0', 'F1', 'F2', 'F3', 'F4'): leg(D(k, -.16), st_('funk_2', 0, .16, .01, .05), .10, .1); leg(E(k, .02), st_('funk_1', .62, .2, .01, .08), .10, .1)
an(D('PFIFF', .02), 'turm_pfeifen', .58, .42, .4, 1.0, 1, None, .02); an(D('RAUSCH', .9), 'turm_pfeifen', .58, .10, .1, 1.0, .8, None, .3); an(D('ECHO', 1.75), 'turm_pfeifen', .58, .06, .1, .8, 1.2, None, .1)
# ---- Donner, selten
for t, g in ((9.2, .16), (D('STEGLEER', 1.2), .20), (D('STEG6', .6), .26), (D('GALERIE', .4), .22), (D('S11', 1.2), .14), (D('STEG10', 1.4), .12)): x = st_('donner', .6, 6.5, .2, 2.); leg(t, filt(x, 28, 260 if ORT(t) == 'stube' else 900), g)

# ---- Musik: tiefer Dauerton, Spannung, Motiv fuer Lene (vier Toene, erst am Schluss vollstaendig)
stk = kurve([[0, .5], [D('J0'), .7], [D('WELLE1'), 1.0], [D('RIEGEL1'), .8], [D('E2'), .45], [D('SCHLAG12'), .7], [D('E6', 1), .45], [D('SCHLAG13'), .7], [D('SCHLAG14', .5), 1.1], [D('SCHLAG14', .9), .3], [D('GIBTNACH'), .7], [D('RUHE', -.5), .5], [D('RUHE'), .12], [D('J11'), .2], [D('SCHRIFT'), .55], [D('FINGER'), .8], [D('SPRUNG1', .3), 1.0], [D('TREPPE1'), .7], [D('LINSE', .4), .35], [D('AMFUNK'), .2], [D('F2'), .4], [D('F3'), .8], [D('RIEGEL2'), .8], [D('STUBE4'), .3], [D('WARTEN'), .5], [D('WARTEN', 4.6), .8], [D('ATMET'), .15], [D('PFIFF'), .1], [D('KLIRR', .2), 1.0], [D('J22'), .8], [D('SPUREN'), .7], [D('ENDE5'), .9], [D('J24'), .4], [D('J25'), .7], [D('SCHRITTE'), 1.0], [D('RENNT'), 1.3], [D('STEG6'), .6], [D('DREI6', -.1), .25], [D('DREI6', .3), 1.1], [D('S1'), .7], [D('WELLE6'), 1.1], [D('LEER6'), .6], [D('ZU7'), .9], [D('WIE5'), .8], [D('S2'), .6], [D('S3'), .9], [D('ROT'), .8], [D('S4'), .5], [D('SCHLAG3'), .9], [D('FOTO8'), .35], [D('LISTE'), .7], [D('S7'), .8], [D('S8'), .5], [W('S8', 24), .8], [D('WARNT'), .5], [D('TROPFEN'), .3], [D('ERSTARRT'), 1.0], [D('ECHO', .3), .3], [D('S9'), .5], [D('S10'), 1.2], [D('VIER', .3), 1.4], [D('VIER', .5), .3], [D('DREI8'), .9], [D('S11'), .6], [D('WELLE9'), 1.1], [D('STILL9'), .3], [D('RIEGEL9'), .8], [D('T3'), .5], [D('S15'), .4], [D('T6'), .3], [D('LANGE'), .35], [D('SCHLAG93'), .7], [D('S17'), .5], [D('SCHLAG94', .5), 1.1], [D('STEG10'), .3], [D('DREI10', .2), 1.0], [D('ERKENNT'), .8], [D('GEHT10'), .35], [D('LICHT10'), .25], [D('TOMALLEIN'), .3], [D('T8'), .5], [D('SEITE10'), 1.0], [D('AUS'), 1.5], [ende, 0], [DA, 0]])
def drone(s): return sum(np.sin(2*np.pi*f*(1 + .0011*s)*np.arange(N)/SR + s*2 + 2.2*np.sin(2*np.pi*v*T + s))*g for f, v, g in ((36.7, .05, .9), (55., .07, .7), (73.4, .09, .5), (82.4, .11, .22), (110., .13, .22), (116.5, .06, .12), (164.8, .10, .06)))
mus += np.stack([np.tanh(drone(s)*.8)*stk*.050 for s in (0, 1)], 1)
def streich(t, fs, d, auf_=.1, ab=.4, g=.05, zit=.004, hell=3400):
    q = zeit(d); y = np.zeros((len(q), 2))
    for i, f in enumerate(fs):
        for s in (0, 1): ph = 2*np.pi*np.cumsum(f*(1 + zit*np.sin(2*np.pi*(5 + i*.37 + s*.2)*q + i) + .0015*(s*2 - 1)))/SR; y[:, (i + s) % 2] += sum(np.sin(ph*h + i*h)/h**1.2 for h in range(1, 8))
    e = np.clip(q/auf_, 0, 1)**1.6*np.clip((d - q)/ab, 0, 1); leg(t, filt(y*e[:, None], 110, hell)/len(fs), g, 0, mus)
def klang(t, f, g, d=2.6): q = zeit(d); leg(t, hall(sum(np.sin(2*np.pi*f*h*q)*a*np.exp(-q*k) for h, a, k in ((1, 1, 1.7), (2.003, .42, 2.6), (3.01, .16, 4), (5.4, .07, 9)))*np.minimum(1, q*250), 2.4, 4200, .45), g, .1, mus)
LENE = (659.3, 587.3, 440.0, 493.9)   # e d a h: vier Toene
def lene(t, n, g=.05, s=.62):
    for i in range(n): klang(t + i*s, LENE[i], g)
lene(D('BILD', 1.9), 2, .045); lene(D('J10', 2.7), 2, .040); lene(D('STUBE4', .1), 2, .032); lene(D('S7', 3.2), 3, .040); lene(D('LANGE', .5), 3, .050, .8); lene(D('NIMMTBILD', .6), 3, .050, .7)
lene(D('LICHT10', .5), 4, .070, .75); leg(D('LICHT10', .3), np.stack([sum(np.sin(2*np.pi*f*zeit(6.6) + k)*g for f, g in ((110, 1), (164.8, .7), (220, .5), (277.2, .4), (329.6, .3)))*np.minimum(1, zeit(6.6)/1.6)*np.minimum(1, (6.6 - zeit(6.6))/2) for k in (0, 1)], 1), .028, 0, mus); lene(E('S19', .05), 4, .045, .55)
for t, fs, d, a_, b_, g in ((D('RINGEN'), (220, 233, 311), 3.0, 2.4, .3, .055), (D('FINGER'), (311, 330), 6.5, 5.5, .4, .05), (D('F3', 2.2), (147, 156, 233), 5., .4, 3., .05), (D('WARTEN', .8), (415, 440), 5.6, 5.0, .5, .045), (D('KLIRR', .16), (466, 494, 698), 1.4, .01, 1.2, .10),
    (D('SPUREN', .6), (147, 156), 6., 2., 2., .045), (D('SCHRITTE'), (233, 247, 349), 5.0, 4.0, .3, .08), (D('DREI6', .25), (156, 165, 247), 3.4, .02, 2.8, .08), (D('X0'), (110, 117), 5., 1.5, 2., .05), (D('S3'), (311, 330, 466), 2.6, .05, 2.2, .06), (D('ROT', 1.3), (147, 220, 233), 3., .8, 1.8, .05), (D('LISTE', 3.4), (233, 247, 349), 3., .1, 2.5, .055),
    (D('ERSTARRT'), (311, 330, 466), 2.4, .02, 2., .09), (D('S10'), (466, 494, 523), 2.2, .5, .15, .075), (D('VIER', .35), (117, 124, 175), 2.6, .02, 2.2, .08), (D('T3', 1.3), (147, 156), 4., 1.5, 1.8, .045), (D('T6', 2.6), (220, 233), 5., 1.6, 3., .045), (D('ERKENNT', .1), (233, 247, 349), 3.6, .05, 3., .07), (D('SEITE10', 1.2), (311, 330, 466, 494), ende - D('SEITE10', 1.2), 3.6, .03, .11)): streich(t, fs, d, a_, b_, g)
for t, g in ((0., .5), (D('GRIFF1', .15), .22), (D('J13', .1), .30), (W('J14', 6), .30), (W('F2', 4), .32), (W('J18', 4), .28), (D('SPUREN', .3), .26), (W('J24', 2), .22), (W('J25', 4), .28), (W('S1', 3), .34), (D('S3', .1), .34), (D('LISTE', 3.4), .32), (W('S7', 14), .30), (D('ERSTARRT', .02), .40), (W('T3', 6), .24), (W('T6', 7), .30), (D('ERKENNT', .1), .34), (W('T8', 5), .28), (D('SEITE10', 1.2), .34), (ende, .60)): leg(t, schlag(42, 2.2, .15), g)
def herz(v_, b_, s0, s1, g0, g1):
    t = v_
    while t < b_ - .2: q = (t - v_)/(b_ - v_); [leg(t + o, np.sin(2*np.pi*(52*zeit(.22) + 1.2*(1 - np.exp(-zeit(.22)*30))))*np.exp(-zeit(.22)*17), g*(g0 + (g1 - g0)*q)) for o, g in ((0, 1), (.19, .7))]; t += s0 + (s1 - s0)*q
herz(D('WARTEN', .6), D('ATMET'), .95, .70, .10, .24); herz(D('HOCH5'), D('JACKE'), .92, .80, .12, .20); herz(D('ECHO', .2), D('S10'), .90, .70, .12, .26); herz(D('SEITE10'), ende, .80, .50, .16, .40)
for d in (1.35, 2.15, 2.95): hieb(ende + d, .5)   # nach dem Schwarz: es klopft

# ---- Mischung: Umgebung weicht der Stimme
h = np.sqrt(np.clip(filt(st.mean(1)**2, None, 10), 0, None)); duck = 1 - .55*np.clip(h/.05, 0, 1); duck = filt(duck, None, 5) if False else np.convolve(duck[::48], np.hanning(121)/60, 'same'); duck = np.interp(T, np.arange(len(duck))*48/SR, duck)
del wind, meer, regen, rau; aus = kurve([[0, 1], [ende, 1], [ende + .04, 0], [DA, 0]]); rest = c(aus)*(mus*c(duck) + bett*c(.35 + .65*duck)) + fx*c(.45 + .55*duck)
mit = lambda x, z: filt(x[int(z['a']*SR):int(z['b']*SR)].mean(1), 300, 4000); eng = np.ones(N, np.float32)   # leise Saetze im Sturm: alles andere so weit zuruecknehmen, dass die Stimme 10 dB darueber liegt
for k, z in Z.items():
    if z.get('w'):
        u = 20*np.log10(np.sqrt((mit(st*.95, z)**2).mean())/np.sqrt((mit(rest, z)**2).mean()))
        if u < 10: eng[int((z['a'] - .1)*SR):int((z['b'] + .1)*SR)] = 10**((max(u, 1) - 10)/20)
n_ = int(.12*SR); q_ = np.cumsum(np.pad(eng, (n_, n_), 'edge'), dtype=np.float64); eng = ((q_[2*n_:] - q_[:-2*n_])/(2*n_))[:N].astype(np.float32); rest *= c(eng); m = st*.95 + rest
m = filt(m, 28); k = int(.5*SR); m[-k:] *= np.linspace(1, 0, k)[:, None]; m = np.tanh(m*1.4)/1.4; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT')
q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sb = lambda x: filt(x.mean(1), 300, 4000); a, b = sb(st*.95), sb(rest); cut = lambda x, t0, t1: x[int(t0*SR):int(t1*SR)]
print('Stimme %.1f  Musik %.1f  Bett %.1f  Effekte %.1f  Spitze %.2f' % (q(st), q(mus), q(bett), q(fx), np.abs(m).max()))
print('Abstand Stimme (dB):', ' '.join(f"{k}:{q(cut(a, z['a'], z['b'])) - q(cut(b, z['a'], z['b'])):.0f}" for k, z in Z.items() if z.get('w')))
print('Pegel je 10 s:', ' '.join('%.0f' % q(cut(m, t, t + 10)) for t in range(0, int(DA), 10)))
