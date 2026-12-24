"""Ton fuer "Das Logbuch": Stimmen + ElevenLabs-Geraeusche (klaenge) + Musik des Nutzers (klaenge-nutzer). Beide Ordner sind privat und liegen nicht in diesem Repo.
Nichts Selbsterzeugtes: nur echte Aufnahmen, bearbeitet mit Hall, Filter, Blenden und Tonhoehe.
python3 ton-leuchtturm.py <build> <klaenge-ordner> <klaenge-nutzer-ordner> -> roh.wav   (braucht spur_*.wav aus plan.py und leuchtturm-schritte.json aus schritte-leuchtturm.js)"""
import glob, json, os, subprocess, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
B, KL, KN = sys.argv[1:4]; H = os.path.dirname(os.path.abspath(__file__)); SR = 48000; P = json.load(open(H + '/leuchtturm-plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); DA = P['dauer']; N = int(DA*SR); T = np.arange(N, dtype=np.float32)/SR; R = np.random.default_rng(28)
D = lambda k, d=0.: Z[k]['a'] + d; E = lambda k, d=0.: Z[k]['b'] + d; W = lambda k, i: Z[k]['w'][min(i, len(Z[k]['w']) - 1)]['a']
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=0)
    return x.astype(np.float32)
zeit = lambda d: np.arange(int(d*SR))/SR
rausch = lambda d: R.standard_normal(int(d*SR))   # nur fuer den Nachhall (hall), nie als Geraeusch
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
def tonh(x, f): a = int(round(400/f)); return resample_poly(x, a, 400, axis=0)   # f>1 hoeher, f<1 tiefer
def st_(n, a=0., d=None, ein=.004, aus=.06, f=1.):   # Stueck aus einem Geraeusch
    x = kl(n)[int(a*SR):None if d is None else int((a + d)*SR)].copy(); x = tonh(x, f) if f != 1 else x; e, u = int(ein*SR), min(len(x), int(aus*SR)); x[:e] *= np.linspace(0, 1, e)[:, None]; x[-u:] *= np.linspace(1, 0, u)[:, None]; return x
def an(t, n, auf, g, pan=0., d=None, f=1., hi=None, vor=None, hl=None, aus=.08, lo=None):   # Geraeusch so legen, dass sein Einschlag (auf, s) genau bei t liegt
    vor = min(auf, .5) if vor is None else min(auf, vor); x = st_(n, auf - vor, None if d is None else d + vor, .01, aus, f)
    if hi or lo: x = filt(x, lo, hi)
    leg(t - vor/f, hall(x, *hl) if hl else x, g, pan)
def schlag(f=46, d=1.6, hart=.3): return hall(filt(st_('schlag_tief', 0, d, .002, min(.6*d, 1.2), f/44), None, 500 + 3000*hart), 1.4, 1800, .3)   # tiefer Schlag (ElevenLabs), in der Tonhoehe angepasst
def nutzer(muster, a, d):   # Stueck aus der Musik des Nutzers, auf gleiche Lautheit gebracht
    f = glob.glob(f'{KN}/{muster}*.mp3')[0]; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(d), '-i', f, '-ar', str(SR), '-ac', '2', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    return x/np.sqrt((x**2).mean())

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
drin = filt(wind, 45, 380, 4)   # innen: nur ein dumpfer Wind, kein Regen, kein Meer
# draussen und bei offener Tuer: einzelne Wellen und Boeen mit Pausen dazwischen, waehrend der Saetze fast weg; keine durchlaufende Rauschflaeche
def einzeln(saat, abst, lang_):
    r = np.random.default_rng(saat); y = np.zeros(N, np.float32); t = 1.5
    while t < DA - 6: d = lang_*(.8 + .5*r.random()); u = np.linspace(0, 1, int(d*SR)); i = int(t*SR); y[i:i+len(u)] = np.maximum(y[i:i+len(u)], (np.sin(np.pi*u**.7)**2*(.6 + .4*r.random())).astype(np.float32)); t += d + abst*(.6 + .8*r.random())
    return y
rede = np.ones(N, np.float32)
for q in Z.values():
    if q.get('w'): rede[max(0, int((q['a'] - .3)*SR)):int((q['b'] + .2)*SR)] = .12
n_ = int(.25*SR); q_ = np.cumsum(np.pad(rede, (n_, n_), 'edge'), dtype=np.float64); rede = ((q_[2*n_:] - q_[:-2*n_])/(2*n_))[:N].astype(np.float32); welle, boee = einzeln(41, 3.2, 3.6)*rede, einzeln(42, 4.5, 3.0)*rede
c = lambda k: k[:, None]
aussen = c(welle)*filt(meer, None, 6000)*.050 + c(boee)*filt(wind, None, 3000)*.034
bett += c(im['steg'])*(aussen + drin*.012) + c(im['stube'])*(drin*.012 + c(auf)*aussen*.6) + c(im['schacht'])*(drin*.014) + c(im['lampe'])*(drin*.012)
gal = stufen([(0, 0.), (D('GALERIE'), 1.), (D('DREHT7'), .55), (D('STIEFEL'), .0)], .05); bett += c(gal)*aussen*.7
for s in np.arange(29.0, 569, 1.0):   # Wanduhr: ein Tick je Sekunde, nur in der Stube; um vier Uhr steht sie
    if ORT(s) == 'stube' and s < ende and not (D('REIN1') < s < D('UHRSTELL', 2.3)) and not (D('VIER', .3) < s < D('SCHLAG94', 2.2)) and not D('FINGER') < s < D('SPRUNG1', .4):
        q = int(s) % 2; laut = 2.4 if D('WARTEN', .3) < s < D('ATMET') else 1.; an(s, 'wanduhr', (1.08, 3.08, 5.08, 7.10)[int(s*7) % 4], .035*laut, .25, .16, (1., .94)[q], 5200)
for a, b, g in ((D('RUHE', -.5), D('SPRUNG1', .4), .030), (D('STUBE4'), D('KNARR'), .022), (D('OFEN'), D('SCHLAG3', 3.5), .085), (D('FOTO8'), D('ECHO'), .022), (D('TOMALLEIN'), ende, .024)):   # Ofen
    x = bettspur(['turm_ofen'], int(a), 9, 1.5, b - a); e = int(.4*SR); x[:e] *= np.linspace(0, 1, e)[:, None]; x[-e:] *= np.linspace(1, 0, e)[:, None]; leg(a, filt(x, None, 2500)*.35*rede[int(a*SR):int(a*SR) + len(x)][:, None], g, -.35, bett)   # Knistern tritt unter den Saetzen zurueck
for a, b, g in ((D('OBEN1'), D('SICHERUNG', 1.0), 0), (D('LINSE', .35), D('AMFUNK', -.03), .05), (D('HOCH5', 4.7), D('RUNTER', -.03), .035), (D('GALERIE'), D('OFEN', -.03), .028)):   # Linse dreht
    if g: x = bettspur(['turm_linse'], int(a) + 1, 5, 1., b - a); e = int(.6*SR); x[:e] *= np.linspace(0, 1, e)[:, None]; leg(a, filt(x, None, 1200)*.35, g, 0, bett)

# ---- Klopfen: immer dieselben drei Schlaege
HIEB = [D('KLOPF1', .55), D('KLOPF1', 1.35), D('KLOPF1', 2.15), D('J0', -.42), D('J1', -.25), D('J1', 2.2), D('DREI6', .25), D('DREI6', 1.05), D('DREI6', 1.85), D('X0', 1.95), D('WEICHT', .5), D('DREI8', .25), D('DREI8', 1.05), D('DREI8', 1.85), D('T1', -.38), D('T2', -.25), D('DREI10', .2), D('DREI10', 1.0), D('DREI10', 1.8), D('T0', 2.0)]
def hieb(t, g=1.):
    x = st_('faust_tuer_3', .045, .25, .002, .12); y = np.zeros((int(.5*SR), 2)); y[:len(x)] += x; k = st_('faust_tuer_1', .03, .20, .002, .1); y[:len(k)] += k*.5; b = filt(st_('schlag_tief', 0, .4, .002, .25, 1.35), None, 300); y[:len(b)] += b*.8
    q = filt(st_('riegel_2', .28, .16, .004, .1), 1200, 4200); y[int(.02*SR):int(.02*SR) + len(q)] += q*.10   # Riegel klirrt mit
    leg(t - .004, hall(y, .9, 2200, .22), g)
gross = {D(k, d) for k in ('KLOPF1', 'DREI6', 'DREI8', 'DREI10') for d in (.25, .55, 1.35, 2.15, 1.05, 1.85, .2, 1.0, 1.8)}
for t in HIEB: hieb(t, .32 if t < 5 else .52 if any(abs(t - g) < .001 for g in gross) else .26)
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
an(D('TASSE', 1.35), 'tuer_zu', .40, .07, 0, .1, 1.6, 2500, .01); an(D('TASSE', 1.35), 'weinglas_2', .60, .05, 0, .2, .8, 3500, .02)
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
fr = kurve([[0, 0], [D('AMFUNK', .6), 0], [D('AMFUNK', .65), .05], [D('AMFUNK', 1.3), 0], [D('RAUSCH', .1), 0], [D('RAUSCH', .2), .26], [D('RAUSCH', 1.3), .14], [D('RIEGEL2', -.1), 0], [D('PFIFF', -.01), 0], [D('PFIFF'), .14], [D('PFIFF', .9), 0], [D('ECHO', -.05), 0], [D('ECHO', .1), .16], [D('ECHO', .9), .035], [D('ECHO', 5.6), .035], [D('ECHO', 5.9), 0], [D('VIER', -.25), 0], [D('VIER', .3), .28], [D('VIER', .36), 0], [DA, 0]])
for k in ('F0', 'F1', 'F2', 'F3', 'F4'): i, j_ = int(D(k, -.1)*SR), int(E(k, .1)*SR); fr[i:j_] = .010   # Funkrauschen nur, solange wirklich gefunkt wird
fx += rau*c(fr)
for k, d in (('J15', -.12), ('J16', -.12), ('J17', -.1), ('J18', -.1), ('S8', -.12), ('S10', -.1)): an(D(k, d), 'kassettentaste_1', .06, .10, .1, .12, 1.1); 
for k in ('F0', 'F1', 'F2', 'F3', 'F4'): leg(D(k, -.16), st_('funk_2', 0, .16, .01, .05), .10, .1); leg(E(k, .02), st_('funk_1', .62, .2, .01, .08), .10, .1)
an(D('PFIFF', .02), 'turm_pfeifen', .58, .42, .4, 1.0, 1, None, .02); an(D('RAUSCH', .9), 'turm_pfeifen', .58, .10, .1, 1.0, .8, None, .3); an(D('ECHO', 1.75), 'turm_pfeifen', .58, .06, .1, .8, 1.2, None, .1)
# ---- Donner, selten
for t, g in ((9.2, .08), (D('STEGLEER', 1.2), .20), (D('STEG6', .6), .26), (D('GALERIE', .4), .22), (D('S11', 1.2), .14), (D('STEG10', 1.4), .12)): x = st_('donner', .6, 6.5, .2, 2.); leg(t, filt(x, 28, 260 if ORT(t) == 'stube' else 900), g)

# ---- Musik: Stuecke des Nutzers als leiser Teppich, Spannung, Motiv fuer Lene (vier Glockentoene, erst am Schluss vollstaendig)
stk = kurve([[0, .5], [D('J0'), .7], [D('WELLE1'), 1.0], [D('RIEGEL1'), .8], [D('E2'), .45], [D('SCHLAG12'), .7], [D('E6', 1), .45], [D('SCHLAG13'), .7], [D('SCHLAG14', .5), 1.1], [D('SCHLAG14', .9), .3], [D('GIBTNACH'), .7], [D('RUHE', -.5), .5], [D('RUHE'), .12], [D('J11'), .2], [D('SCHRIFT'), .55], [D('FINGER'), .8], [D('SPRUNG1', .3), 1.0], [D('TREPPE1'), .7], [D('LINSE', .4), .35], [D('AMFUNK'), .2], [D('F2'), .4], [D('F3'), .8], [D('RIEGEL2'), .8], [D('STUBE4'), .3], [D('WARTEN'), .5], [D('WARTEN', 4.6), .8], [D('ATMET'), .15], [D('PFIFF'), .1], [D('KLIRR', .2), 1.0], [D('J22'), .8], [D('SPUREN'), .7], [D('ENDE5'), .9], [D('J24'), .4], [D('J25'), .7], [D('SCHRITTE'), 1.0], [D('RENNT'), 1.3], [D('STEG6'), .6], [D('DREI6', -.1), .25], [D('DREI6', .3), 1.1], [D('S1'), .7], [D('WELLE6'), 1.1], [D('LEER6'), .6], [D('ZU7'), .9], [D('WIE5'), .8], [D('S2'), .6], [D('S3'), .9], [D('ROT'), .8], [D('S4'), .5], [D('SCHLAG3'), .9], [D('FOTO8'), .35], [D('LISTE'), .7], [D('S7'), .8], [D('S8'), .5], [W('S8', 24), .8], [D('WARNT'), .5], [D('TROPFEN'), .3], [D('ERSTARRT'), 1.0], [D('ECHO', .3), .3], [D('S9'), .5], [D('S10'), 1.2], [D('VIER', .3), 1.4], [D('VIER', .5), .3], [D('DREI8'), .9], [D('S11'), .6], [D('WELLE9'), 1.1], [D('STILL9'), .3], [D('RIEGEL9'), .8], [D('T3'), .5], [D('S15'), .4], [D('T6'), .3], [D('LANGE'), .35], [D('SCHLAG93'), .7], [D('S17'), .5], [D('SCHLAG94', .5), 1.1], [D('STEG10'), .3], [D('DREI10', .2), 1.0], [D('ERKENNT'), .8], [D('GEHT10'), .35], [D('LICHT10'), .25], [D('TOMALLEIN'), .3], [D('T8'), .5], [D('SEITE10'), 1.0], [D('AUS'), 1.5], [ende, 0], [DA, 0]])
TEIL = [(0., 'The_Sound_From', 0), (D('RUHE', -.6), 'Doppelg', 245), (D('FINGER', -1.), 'Doppelg', 5), (D('LINSE', -.5), 'Doppelg', 330), (D('F2'), 'Suspense_Sound', 22), (D('STUBE4', -.5), 'Doppelg', 290), (D('KLIRR'), 'Horror_Music', 8), (D('RENNT', -.6), 'Horror_Chase', 12), (D('STEG6', -.5), 'The_Sound_From', 40), (D('S1', -1.), 'Doppelg', 120), (D('S3', -1.), 'Horror_Music', 40), (D('FOTO8', -1.), 'Doppelg', 400), (D('S9', -1.), 'Suspense_Sound', 60),
        (D('VIER', .4), 'The_Sound_From', 70), (D('STILL9', -.5), 'Doppelg', 255), (D('SCHLAG93', -1.), 'Horror_Music', 20), (D('STEG10', -.5), 'Doppelg', 180), (D('LICHT10', -.5), 'Doppelg', 300), (D('SEITE10', -.8), 'Suspense_Sound', 95), (ende, '', 0)]
lang = {'The_Sound_From': 125, 'Doppelg': 680, 'Suspense_Sound': 128, 'Horror_Music': 100, 'Horror_Chase': 170}
for (a, m, o), (b, _, _) in zip(TEIL, TEIL[1:]):   # weich ineinander blenden; reicht ein Stueck nicht, setzt es ueberblendet neu ein
    t = a
    while t < b - .1:
        d = min(b - t, lang[m] - o) + 2.5; x = nutzer(m, o, d); u = min(int(2.5*SR), len(x)//2); r_ = np.sin(np.linspace(0, np.pi/2, u))[:, None]; x[:u] *= r_; x[-u:] *= r_[::-1]; leg(t, x, .030, 0, mus); t += d - 2.5; o = 10
mus += bettspur(['drone_dunkel'], 31, 14, 5.)*.012; mus *= c(stk)
GL = 270.   # Grundton der Uhrschlag-Aufnahme
LENE = (659.3, 587.3, 440.0, 493.9)   # e d a h: vier Toene, aus dem Uhrschlag hochgestimmt
def lene(t, n, g=.05, s=.62):
    for i in range(n): leg(t + i*s, hall(st_('turm_uhrschlag', 0, 5.8, .003, 1.5, LENE[i]/GL), 2.4, 4200, .35), g*1.3, .1)
lene(D('BILD', 1.9), 2, .045); lene(D('J10', 2.7), 2, .040); lene(D('STUBE4', .1), 2, .032); lene(D('S7', 3.2), 3, .040); lene(D('LANGE', .5), 3, .050, .8); lene(D('NIMMTBILD', .6), 3, .050, .7); lene(D('LICHT10', .5), 4, .070, .75); lene(E('S19', .05), 4, .045, .55)
def steigt(t, g, d=5.4, f=1., n='spannung_steigt', gipfel=5.5): a = max(0, gipfel - d*f); x = st_(n, a, gipfel - a + .15, .4, .15, f); leg(t - (gipfel - a)/f, x, g)   # schwillt an, Gipfel genau bei t
def stich(t, g, f=1.): x = st_('schreck', 0, 1.9, .004, .6, f); leg(t, hall(filt(x, 60, 5000), 1.8, 3000, .3), g)
for t, g, d, f in ((D('RINGEN', 3.0), .16, 3., 1.), (D('FINGER', 6.4), .16, 5.4, .95), (D('WARTEN', 6.3), .14, 5.4, 1.05), (D('SCHRITTE', 4.9), .20, 5., .9), (D('S10', 2.2), .18, 2.2, 1.1), (D('T3', 5.2), .10, 4., .85), (ende, .42, 5.4, 1.)): steigt(t, g, d, f)
steigt(D('X0', 3.0), .10, 3., .9, 'sog_schnitt_3', 3.3); steigt(D('ROT', 3.8), .10, 2.6, .9, 'sog_schnitt_1', 2.1); steigt(D('T6', 6.2), .10, 3., .8, 'sog_schnitt_4', 4.4); steigt(ende, .30, 3.6, 1., 'sog_schnitt_4', 4.5)
for t, g, f in ((D('F3', 2.2), .10, .7), (D('KLIRR', .16), .30, 1.), (D('SPUREN', .6), .10, .65), (D('DREI6', .25), .20, .8), (D('S3'), .16, .95), (D('LISTE', 3.4), .16, .8), (D('ERSTARRT'), .26, .95), (D('VIER', .35), .26, .75), (D('ERKENNT', .1), .20, .8), (D('SEITE10', 1.2), .20, .9)): stich(t, g, f)
for t, g in ((D('GRIFF1', .15), .22), (D('J13', .1), .30), (W('J14', 6), .30), (W('F2', 4), .32), (W('J18', 4), .28), (D('SPUREN', .3), .26), (W('J24', 2), .22), (W('J25', 4), .28), (W('S1', 3), .34), (D('S3', .1), .34), (D('LISTE', 3.4), .32), (W('S7', 14), .30), (D('ERSTARRT', .02), .40), (W('T3', 6), .24), (W('T6', 7), .30), (D('ERKENNT', .1), .34), (W('T8', 5), .28), (D('SEITE10', 1.2), .34), (ende, .60)): leg(t, schlag(42, 2.2, .15), g)
def herz(v_, b_, s0, s1, g0, g1):
    t = v_
    while t < b_ - .2: q = (t - v_)/(b_ - v_); leg(t, st_('herzschlag', 0, min(.55, s1), .004, .12), g0 + (g1 - g0)*q); t += s0 + (s1 - s0)*q
herz(D('WARTEN', .6), D('ATMET'), .95, .70, .10, .24); herz(D('HOCH5'), D('JACKE'), .92, .80, .12, .20); herz(D('ECHO', .2), D('S10'), .90, .70, .12, .26); herz(D('SEITE10'), ende, .80, .50, .16, .40)
for d in (1.35, 2.15, 2.95): hieb(ende + d, .5)   # nach dem Schwarz: es klopft

# ---- Mischung: Umgebung weicht der Stimme
h = np.sqrt(np.clip(filt(st.mean(1)**2, None, 10), 0, None)); duck = 1 - .55*np.clip(h/.05, 0, 1); duck = filt(duck, None, 5) if False else np.convolve(duck[::48], np.hanning(121)/60, 'same'); duck = np.interp(T, np.arange(len(duck))*48/SR, duck)
del wind, meer, regen, rau; aus = kurve([[0, 1], [ende, 1], [ende + .04, 0], [DA, 0]])
# Musik und Raum zusammen: unter jedem Satz mindestens 18 dB leiser als dieser Satz, in Pausen mindestens 14 dB leiser als die Stimmen im Schnitt (mit Reserve fuer die Verdichtung am Ende)
grund = c(aus*np.interp(T, [0, 1, 15], [0, .25, 1]).astype(np.float32))*(mus*c(duck) + bett*c(.35 + .65*duck)); pegel = lambda x: np.sqrt((x**2).mean()) + 1e-9
SATZ = [z for z in Z.values() if z.get('w')]; ref = float(np.median([pegel(st[int(z['a']*SR):int(z['b']*SR)]) for z in SATZ]))*.95; soll = np.full(N, ref*10**(-17/20), np.float32)
for z in SATZ: i, j = int((z['a'] - .25)*SR), int((z['b'] + .25)*SR); soll[max(0, i):j] = np.minimum(soll[max(0, i):j], min(ref, pegel(st[int(z['a']*SR):int(z['b']*SR)])*.95)*10**(-21/20))
soll *= np.interp(T, [0, 15, 18], [.5, .6, 1]).astype(np.float32)
m_ = np.pad((grund**2).mean(1).astype(np.float64), int(.15*SR)); q_ = np.cumsum(m_); w_ = int(.3*SR); ist = np.sqrt(np.maximum(q_[w_:] - q_[:-w_], 0)/w_ + 1e-12)[:N]; ist = np.pad(ist, (0, N - len(ist)), 'edge')
g_ = np.minimum(1, soll/ist); h_ = g_[:N//480*480].reshape(-1, 480).min(1); h_ = np.array([h_[max(0, i - 20):i + 21].min() for i in range(len(h_))]); h_ = np.convolve(np.pad(h_, 20, 'edge'), np.hanning(43)[1:-1]/np.hanning(43)[1:-1].sum(), 'valid'); grund *= c(np.interp(T, (np.arange(len(h_)) + .5)*480/SR, h_).astype(np.float32))
rest = grund + fx*c(.45 + .55*duck)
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
gp = lambda t0, t1: 20*np.log10(pegel(cut(grund, t0, t1))/ref); FR = [(p['b'] + .3, q_['a'] - .3) for p, q_ in zip(SATZ, SATZ[1:]) if q_['a'] - p['b'] > 1]
print('Musik+Raum unter dem Satz, schlechtester Wert (dB): %.1f' % min(20*np.log10(pegel(cut(st*.95, z['a'], z['b']))/pegel(cut(grund, z['a'], z['b']))) for z in SATZ), ' in Pausen: %.1f' % -max(gp(a, b) for a, b in FR), ' erste 15 s: %.1f' % -gp(0, 15))
hoch = lambda x, q: np.sqrt((filt(x[int(q['a']*SR):int(q['b']*SR)].mean(1), 1500, 9000)**2).mean()) + 1e-9
print('Rauschen (1,5 bis 9 kHz) unter dem Satz, schlechteste (dB):', ' '.join(f'{k}:{v:.0f}' for v, k in sorted((20*np.log10(hoch(st*.95, q)/hoch(grund, q)), k) for k, q in Z.items() if q.get('w'))[:8]))
print('alles zusammen:', ' '.join(f'{k}:{v:.0f}' for v, k in sorted((20*np.log10(hoch(st*.95, q)/hoch(rest, q)), k) for k, q in Z.items() if q.get('w'))[:10]))
