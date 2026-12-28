"""Ton fuer "Hol mich ab": Stimmen, dazu nur ElevenLabs-Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
KL=/pfad/klaenge python3 film/ton-holmichab.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json, herz.json, schreck.json   (vorher: hm-schnitte.js -> schnitte.json, laufpruefe.js -> schritte.json)
Danach: python3 film/schreckton.py misch roh.wav schreck.wav mix.wav"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve, find_peaks
from schritte import lade, filt, treffer, anschlag, Schritte, SR
from schreckton import schlag, stille, moment
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; D = P['dauer']; N = int(D*SR); SC = [q[0] for q in json.load(open(B + '/schnitte.json'))] + [D]
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d; we = lambda k, i, d=0: Z[k]['w'][i]['b'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); T = np.arange(N)/SR; _k = {}
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = min(len(x)//2, max(1, int(ein*SR))), min(len(x)//2, max(1, int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); tempo = lambda x, v: np.interp(np.arange(0, len(x) - 1, v), np.arange(len(x)), x)
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); sch = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., v=1., pruef=True): treffer(fx, t, x, g, pan, v); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.):
    i = int(t*SR); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def flaeche(z, n, t0, t1, g, lo=None, hi=None, ein=.12, aus=.12, ab=1., g1=None, v=1.):   # lange Umgebung, links und rechts versetzt, Pegel ist RMS
    x = k(n); x = tempo(x, v) if v != 1 else x; x = filt(x, lo, hi) if lo or hi else x; x = x/np.sqrt((x**2).mean() + 1e-12); u = int(1.2*SR); m = int((t1 - t0)*SR)
    if m < 2000: return
    for c in (0, 1):
        y = np.zeros(m + u); q = int((ab + 7.3*c)*SR) % max(1, len(x) - 3*u); i = 0
        while i < m:
            s = x[q:q + m + u - i].copy(); b = min(u, len(s)//2); s[-b:] *= np.sqrt(np.linspace(1, 0, b)); s[:b] *= np.sqrt(np.linspace(0, 1, b)) if i else 1; y[i:i + len(s)] += s; i += max(len(s) - u, 1000); q = 0
        i = int(t0*SR); y = rand(y[:m], ein, aus)*np.linspace(g, g if g1 is None else g1, m); y = y[:N - i]; z[i:i + len(y), c] += y
# ================================================================ Orte und ihre Umgebung
R_, IA, IS = .011, .010, .0045   # Regen draussen, im Auto, drinnen
O = [(0, a('E1', -.7), 'fahrt'), (a('E1', -.7), w('E1', 2), 'strasse'), (w('E1', 2), a('E4', -.12), 'zimmer'), (a('E4', -.12), a('STIEG'), 'flur'), (a('STIEG'), a('E7'), 'treppe'), (a('E7'), a('EINST'), 'strasse'), (a('EINST'), a('E8', -.2), 'auto'), (a('E8', -.2), a('E10', -.2), 'fahrt'), (a('E10', -.2), a('ANKUNFT'), 'tunnel'), (a('ANKUNFT'), a('E12', -.1), 'rast'), (a('E12', -.1), a('E14', -.3), 'laden'), (a('E14', -.3), a('FLUCHT', 4.2), 'wc'), (a('FLUCHT', 4.2), a('FLUCHT', 6.0), 'laden'), (a('FLUCHT', 6.0), a('FLUCHT', 10.6), 'rast'), (a('FLUCHT', 10.6), a('SPERRE'), 'auto'), (a('SPERRE'), a('BREMS', 1.8), 'fahrt'), (a('BREMS', 1.8), a('GAS'), 'auto'), (a('GAS'), a('E24', 1.4), 'fahrt'), (a('E24', 1.4), a('LOSF', .1), 'bruecke'), (a('LOSF', .1), e('E26'), 'fahrt'), (e('E26'), a('E27', -.1), 'motel'), (a('E27', -.1), a('RENN', 3.05), 'zimmer7'), (a('RENN', 3.05), a('EIN3', 1.55), 'motel'), (a('EIN3', 1.55), a('E34', -.1), 'auto'), (a('E34', -.1), a('SCHRECK'), 'fahrt'), (a('SCHRECK', 3.0), D, 'schluss')]
for i, (t0, t1, o) in enumerate(O):
    t0, t1 = schn(t0) if abs(schn(t0) - t0) < 1.2 else t0, schn(t1) if abs(schn(t1) - t1) < 1.2 else t1; F = lambda n, g, *q, **m: flaeche(at, n, t0, t1, g, *q, ab=1 + 3.1*i, **m)
    if o in ('strasse', 'motel', 'rast', 'schluss'): F('regen_fenster', R_*(1.0 if o != 'rast' else .7), 250, 7000); F('wind', .006, 80, 700)
    if o == 'schluss': F('wald_nacht_tropfen_1', .010, 200, 8000)
    if o in ('auto', 'fahrt'): F('regen_fenster', IA*.75, 200, 4200)
    if o == 'fahrt': F('auto_innen', .020, 50, 1400); F('mama_reifen', .0055, 120, 1800)
    if o == 'tunnel': F('auto_innen', .020, 50, 1100); F('mama_bruecke', .013, 90, 1500)
    if o in ('zimmer', 'flur', 'zimmer7'): F('regen_fenster', IS*(1.25 if o != 'flur' else .6), 200, 2600)
    if o == 'treppe': F('wind', .006, 100, 900)
    if o in ('laden', 'wc'): F('neonroehre', .0050 if o == 'laden' else .0070, 100, 5000)
    if o == 'bruecke': F('wald_nacht_tropfen_1', .008, 300, 7000); F('wind', .006, 80, 600)
# ================================================================ Schritte (aus dem Bild gemessen)
SJ = json.load(open(B + '/schritte.json')) if os.path.exists(B + '/schritte.json') else []; S_ = Schritte(KL); BO = {**{o: 'holz' for o in ('zimmer', 'flur', 'zimmer7')}, **{o: 'stein' for o in ('treppe', 'strasse', 'fahrt', 'auto', 'tunnel', 'rast', 'laden', 'wc', 'bruecke', 'motel', 'schluss')}}; SJ = [[q[0], q[1], q[2], next((o for x, y, o in O if x <= q[0] < y), 'strasse'), *q[4:]] for q in SJ if not any(r is not q and r[1] == q[1] and abs(r[0] - q[0]) < .06 for r in SJ)]
EV += S_.setze(fx, [q for q in SJ if not (a('TREPPE') - .3 < q[0] < a('TREPPE', 2.3))], BO, .085, {}, lambda t, wer: .62 if a('FLUCHT', 6) < t < a('FLUCHT', 7.8) or a('RENN', 3.0) < t < a('RENN', 4.7) else 1.)
eisen = lambda i: st('turm_schritt_eisen', .2 + 1.05*(i % 7), 1.0 + 1.05*(i % 7), .005, .2)
for i, q in enumerate(q for q in SJ if a('TREPPE') - .3 < q[0] < a('TREPPE', 2.3)): tr(q[0], eisen(i), .17, 'Metalltreppe')
# ================================================================ Handlungen
klick = lambda t, g=.12: tr(t, k('lichtschalter_2'), g, 'Lichtschalter')
vib = norm(filt(st('handy_vibriert', 0, 1.1, .02, .12), 90, 6000)); stf = lambda t, g=.05, v=1.: leg(fx, t, tempo(norm(filt(st('stoff', .3, 1.2, .08, .25), 250, 6000)), v), g)
anf = lambda t0, i, g: tr(t0, st('motor_start_%d' % i, 0, 2.6, .01, .6), g, 'Motor startet', pruef=False)
kl_ = lambda i: st('klopfen', *[(0, .35), (.35, .8), (.8, 1.3)][i % 3], .002, .12)
# Vorschau und Zimmer
for i, q in enumerate((-1.36, -1.07, -.78, .30, .70, 1.10)): tr(w('E1', 7, q), hall(filt(k('klinke_1'), 700, 7000), .25, 3000, .15), .15, 'Klopfen ans Glas', .25, 1.25)
leg(fx, w('E1', 11, -.50), vib[:int(.5*SR)], .11, .1)
for i in range(3): leg(fx, w('E1', 11, .05 + 1.15*i), vib, .11, .1) if w('E1', 11, .05 + 1.15*i) < a('KLING', .9) else None
stf(a('KLING', .8)); klick(schn(a('K0', -.1)) + .04); stf(a('E4', .1), .07)
stf(w('E5', 13, .22), .06, 1.2); stf(w('E5', 13, .92), .08)
tr(e('TUER', -.35), hall(filt(k('tuer_zu'), 60, 5000), .8, 2600, .25), .19, 'Wohnungstuer', pruef=False)
# Strasse, Licht aus, Nachricht, Auto
tr(a('NACHR', .55), filt(k('lichtschalter_2'), 200, 2200), .035, 'Licht aus', pruef=False); leg(fx, a('NACHR', 1.3), vib[:int(.55*SR)], .12); leg(fx, a('NACHR', 1.9), vib[:int(.4*SR)], .10)
tr(schn(a('EINST')) + .06, k('taxi_autotuer_zu'), .22, 'Autotuer zu', -.2, pruef=False); leg(fx, a('EINST', .45), k('taxi_gurt_zieht'), .10, -.1); tr(a('EINST', 1.25), k('taxi_gurt_klickt'), .16, 'Gurt klickt', pruef=False)
tr(a('EINST', 2.60), st('schluessel_dreht', 0, 1.0, .01, .2), .10, 'Schluessel', pruef=False); anf(a('EINST', 2.78), 1, .24)
wisch = norm(filt(st('schuhe_quietschen_1', 0, .5, .03, .2), 500, 3500))
for t0, t1 in ((a('E8'), e('E8', -.1)), (a('E9', 2.5), e('E9'))):
    t = t0
    while t < t1: leg(fx, t, wisch, .016, .2*(-1)**int((t - t0)/.575)); t += .575
tr(schn(a('UMDREH')) + .1, norm(filt(st('stoff', .3, .9, .01, .2), 200, 5000)), .07, 'Umdrehen', pruef=False)
# Raststaette
for i in range(4): leg(fx, w('E11', 14) + .1 + .62*i, norm(filt(st('mama_blech', 1.0 + i*.4, 1.35 + i*.4, .02, .2), 300, 4500)), .035*.8**i, .3)
leg(fx, a('E11', 3.0), vib[:int(.5*SR)], .10); leg(fx, a('E15', .1), vib[:int(.5*SR)], .10)
for q in (.0, .5, 1.3, 1.55, 2.6): leg(fx, a('E14') + q, norm(filt(st('neonroehre', 1.0, 1.18, .005, .05), 300, 7000)), .030)
leg(fx, a('KLINGEL', .02), norm(filt(k('telefon_klingelt'), 250, 6000)), .12); leg(fx, a('KLINGEL', .1), vib, .07)
for i in range(4): leg(fx, a('SCHUH', 1.5) + .45*i, tempo(norm(filt(st('kratzen_1', .5 + .7*i, 1.0 + .7*i, .03, .15), 150, 3000)), .8), .06)
tr(a('FLUCHT', 8.62), k('klinke_1'), .16, 'Tuergriff', pruef=False); tr(a('FLUCHT', 11.08), k('taxi_autotuer_zu'), .30, 'Autotuer knallt'); leg(fx, a('FLUCHT', 11.4), k('taxi_gurt_zieht'), .10); tr(a('FLUCHT', 12.3), k('taxi_gurt_klickt'), .16, 'Gurt klickt', pruef=False); tr(w('E17', 0), k('klinke_2'), .13, 'Verriegelt', pruef=False)
anf(a('EIN2', .6), 2, .26); leg(fx, a('EIN2', 1.6), st('taxi_reifen_kurve', 0, 1.4, .05, .4), .10)
for i in range(3): leg(fx, a('SPERRE', .6) + 1.3*i, st('taxi_blinker', 0, 1.2, .02, .05), .035)
# Haltestelle, Verfolgung, Dach
leg(fx, a('E20', .2), norm(filt(st('knochen_brechen_1', 0, 2.8, .02, .5), 200, 6000)), .09, .2); leg(fx, a('AUFST', .4), norm(filt(st('knochen_brechen_2', 0, 2.8, .02, .5), 200, 6000)), .12, .2); leg(fx, a('AUFST', 2.6), norm(filt(st('mama_blech', 0, 2.2, .02, .6), 120, 4000)), .10, .2)
STEH = lambda t: (lambda u: 1.4*u*u + .3*u if u < .5 else 1 - .5*((1 - u)*2)**1.35)(min(1, max(0, (t - w('E20', 1, -.05))/(a('AUFST', 4.3) - w('E20', 1, -.05)))))
BR = next(q for q in np.arange(w('E20', 1, -.05), a('AUFST', 4.3), .01) if STEH(q) >= .5); tr(BR + .01, filt(k('fenster_tuer_splittert'), 60, 7000), .24, 'Dach bricht', .1, pruef=False)
for i, q in enumerate((.86, .97, 1.08, 1.22)): tr(BR + q, filt(st('schaufel_holz_%d' % (i + 1), 0, .7, .002, .2), 80, 5000), .13, 'Brett faellt', .1, pruef=False)
leg(fx, a('BREMS', 1.9), norm(filt(st('klassentreffen_wein_eingiessen', 0, 2.0, .3, .8), 2500, 9000)), .02)
t = a('LAUF', .1); i = 0
while t < e('E21', .3):
    tr(t, filt(k('koerper_faellt_%d' % (1, 2, 4)[i % 3]), 70, 2600), .085*(.8 + .2*(i % 2)), 'Haende auf Asphalt', -.4, 1.35, False); t += .165 if i % 2 else .195; i += 1
for i, q in enumerate((9, 11)): leg(fx, w('E22', q), tempo(norm(filt(st('kratzen_1', 1.5 + i*2, 2.6 + i*2, .05, .3), 300, 6000)), .85), .09)
for q in (2.75, 3.6, 4.35): tr(a('DACH', q), hall(filt(k('koerper_faellt_1'), 45, 3500) + .5*filt(tempo(k('stahltuer_1'), .8)[:len(k('koerper_faellt_1'))], 60, 2500), .4, 1800, .2), .46, 'Schlag aufs Dach', pruef=False)
leg(fx, a('BREMS', .5), k('taxi_reifen_kurve'), .34); tr(a('BREMS', 1.75), hall(k('koerper_faellt_2'), .3, 2000, .15), .26, 'Aufprall auf der Strasse', pruef=False); leg(fx, a('BREMS', 1.9), norm(filt(st('kratzen_1', 3, 4.6, .03, .5), 100, 2500)), .10)
leg(fx, w('E23', 5), norm(filt(st('knochen_brechen_1', .3, 2.6, .02, .5), 200, 6000)), .13)
leg(fx, a('GAS', .1), st('motor_start_2', 1.6, 4.4, .1, .6), .16); leg(fx, a('GAS', .2), st('taxi_reifen_kurve', 0, 1.2, .02, .3), .16)
# Unterfuehrung
for q in (.2, 1.1): leg(fx, a('D8', q), norm(filt(st('motor_start_3', 0, .62, .01, .1), 80, 5000)), .20)
TROPF = a('TROPF', 2.2); tr(TROPF, hall(st('wassertropfen_1', 0, .8, .002, .3), .6, 5000, .3), .17, 'Tropfen')
LOS = a('LOSF', .1); leg(fx, a('START', .55), norm(filt(st('motor_start_3', 0, 1.3, .01, .1), 80, 5000)), .20); anf(a('START', 1.0), 1, .32); leg(fx, LOS - .1, st('motor_start_2', 1.6, 4.4, .15, .6), .14); leg(fx, LOS + .1, st('taxi_reifen_kurve', 0, 1.2, .02, .3), .18); tr(LOS + 1.1, hall(k('koerper_faellt_4'), .7, 1600, .3), .28, 'faellt von der Decke', pruef=False)
# Motel
tr(e('FRIER', -1.55), norm(filt(st('funk_1', 0, .5, .005, .1), 400, 5000)), .07, 'Verbindung weg', pruef=False); tr(w('E27', 4, .1), k('tuer_zu'), .20, 'Zimmertuer zu', pruef=False); tr(w('E27', 6, .1), hall(k('riegel_1'), .3, 3000, .12), .24, 'Riegel', pruef=False)
leg(fx, w('E27', 7, .3), k('stuhl_ruecken_1'), .17); tr(e('E27', .10), k('stuhl_1'), .20, 'Stuhl unter der Klinke', pruef=False)
flaeche(fx, 'taxi_funk_rauscht', schn(a('E28', -.1)), schn(a('STUFEN')), .0045, 400, 4000)
STU = [a('STUFEN', 1.75) + 1.15*i + .575 for i in range(12) if a('STUFEN', 1.75) + 1.15*i + .575 < w('E29', 7)]
for i, t in enumerate(STU): tr(t, hall(filt(tempo(eisen(i), .72), 40, 4200), .5, 1600, .25), .15 + .016*i, 'schwerer Schritt auf Eisen', .15)
tr(a('RENN', 1.80), hall(k('riegel_1'), .3, 3000, .12), .20, 'Riegel auf', pruef=False); tr(a('RENN', 2.40), k('klinke_1'), .17, 'Klinke', pruef=False); leg(fx, a('RENN', .35), k('stuhl_ruecken_1'), .17)
for q in (.1, .85, 1.5): tr(a('RUCK', q), hall(st('faust_tuer_1', 0, .5, .002, .2), .4, 2200, .2), .34, 'Tuer ruckt', pruef=False); leg(fx, a('RUCK', q + .05), norm(st('klinke_ruettelt', .1, .7, .01, .15)), .17)
leg(fx, a('E33', -.2), st('auto_innen', 1, 3.4, .6, .9), .10); leg(fx, a('E33', 1.2), vib[:int(.5*SR)], .11)
# Kombi
tr(a('SPIEGEL', -.355), k('lichtschalter_2'), .16, 'Licht geht aus', pruef=False); tr(a('SPIEGEL', .02), k('lichtschalter_1'), .10, 'Licht geht an', pruef=False); tr(a('RENN', 5.15), k('klinke_1'), .24, 'Er stoesst die Tuer auf', pruef=False); tr(a('EIN3', 1.52), k('taxi_autotuer_zu'), .30, 'Autotuer zu'); leg(fx, a('EIN3', 2.0), k('taxi_gurt_zieht'), .10); tr(a('EIN3', 2.8), k('taxi_gurt_klickt'), .16, 'Gurt klickt', pruef=False)
leg(fx, a('E34', -.1), st('motor_start_2', 1.6, 4.4, .2, .6), .12); leg(fx, a('P6', -3.2), filt(st('motor_start_2', 1.6, 4.4, .4, .7), 60, 1800), .07, -.3); tr(a('P6', -.40), k('autotuer_1'), .12, 'Papas Autotuer', -.3, pruef=False); leg(fx, a('E36', -.35), vib[:int(.5*SR)], .10)
for i in range(5): leg(fx, w('E37', 9) + .3*i, norm(filt(st('knochen_brechen_2', .3*i, .3*i + .28, .01, .08), 300, 6000)), .07)
leg(fx, a('K12', -.6), norm(filt(st('knochen_brechen_1', 0, 2.8, .05, .5), 200, 6000)), .16); [tr(a('TIPP', q), norm(filt(st('stoff', .3, .5, .002, .1), 100, 2500)), .08, 'tippt auf den Bommel', pruef=False) for q in (.70, 1.2)]
tr(a('KLACK', .93), hall(k('riegel_2'), .2, 4000, .1), .42, 'Knopf geht runter'); 
for q in (1.6, 1.95, 2.2): leg(fx, a('KLACK', q), norm(st('klinke_ruettelt', .1, .42, .005, .06)), .15)
# ================================================================ Stimmen
sp = np.zeros((N, 2))
for n, g, pan in (('erz', 1., 0.), ('motor', 1., 0.), ('du', 1., 0.), ('kopie', 1.03, 0.), ('papa', 1., 0.)):
    x = sf.read(f'{B}/spur_{n}.wav')[0]; x = np.pad(x, (0, max(0, N - len(x))))[:N]
    if n == 'kopie':   # Regel 67: solange es Papa nachmacht, Papas Stimme; wenn die Maske faellt, sehr tief (gleiche Aufnahme, gleiche Laenge)
        import subprocess, tempfile
        for z_, h_ in (('K12', .60), ('K13', .60)):
            i0, i1 = int((a(z_) - .05)*SR), int((e(z_) + .06)*SR)
            with tempfile.TemporaryDirectory() as td:
                sf.write(td + '/a.wav', x[i0:i1], SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', td + '/a.wav', '-af', f'rubberband=pitch={h_}:formant=shifted:pitchq=quality', td + '/b.wav'], check=True); y = sf.read(td + '/b.wav')[0]
            y = np.pad(y, (0, max(0, i1 - i0 - len(y))))[:i1 - i0]; y *= np.sqrt((x[i0:i1]**2).mean()/max(1e-12, (y**2).mean())); r_ = np.minimum(1, np.minimum(np.arange(len(y)), np.arange(len(y))[::-1])/(.012*SR)); x[i0:i1] = y*r_
    if n not in ('erz', 'motor'):   # Raum: Toiletten hallen, Auto ist trocken, Zimmer kurz
        nass = np.zeros(N); [nass.__setitem__(slice(int(t0*SR), int(t1*SR)), {'wc': .30, 'laden': .14, 'rast': .10, 'bruecke': .12, 'tunnel': .06, 'zimmer': .08, 'flur': .1, 'zimmer7': .10, 'motel': .07}.get(o, .03)) for t0, t1, o in O]; x = x + (hall(x, .8, 3000, 1.)[:N] - x)*nass
        if n == 'kopie': vt = (T > a('K10') - .2) & (T < e('K11') + .3); x = np.where(vt, filt(x, 90, 1500)*1.35, x)   # durch die Tuer
    sp += np.stack([x, x], 1)*g
# ================================================================ Musik: leise Teppiche und Anstiege
def teppich(n, t0, t1, g0, g1, lo=50, hi=2500): flaeche(mus, n, t0, t1, g0, lo, hi, 1.2, .5, 2., g1)
TS = [a('SPIEGEL', .02), w('E22', 8, .05), a('GAS', 3.3), a('E25', 3.98), a('KLO', .12), a('SCHRECK', .02)]; NAME = ['Kabine offen im Spiegel', 'Schlag aufs Dach', 'Gesicht am Fenster', 'haengt an der Decke', 'Klopfen', 'Maske, letzter Schreck']
TS[2] = min(SC, key=lambda q: abs(q - a('GAS', 2.6))) + .75; TS[3] = schn(TS[3]) + .02
teppich('drone_dunkel', 0, a('E1', -.7), .012, .018); teppich('spannung_teppich_1', a('E3'), a('E7', -.3), .005, .008); teppich('drone_dunkel', a('E7'), a('E9'), .008, .013); teppich('spannung_teppich_2', a('E9'), a('ANKUNFT'), .009, .016); teppich('spannung_teppich_1', a('E12'), TS[0], .006, .014)
teppich('drone_dunkel', a('P1'), a('FLUCHT'), .007, .012); teppich('spannung_teppich_2', a('FLUCHT'), a('SPERRE'), .016, .010); teppich('spannung_teppich_1', a('E19'), a('LAUF'), .007, .015); teppich('spannung_teppich_2', a('LAUF'), TS[1], .015, .018); teppich('spannung_teppich_2', TS[1] + 1.5, a('GAS'), .014, .012); teppich('drone_dunkel', a('E24', 1.5), TS[3], .005, .011); teppich('spannung_teppich_2', TS[3] + 2, a('MOT'), .015, .006)
teppich('spannung_teppich_1', a('E28'), TS[4], .006, .014); teppich('drone_dunkel', a('K10'), a('E33'), .008, .010); teppich('drone_dunkel', a('AUGEN'), a('E37'), .006, .010); teppich('spannung_teppich_2', a('E37'), TS[5], .009, .018)
for t1, d, g in ((TS[0] - 1.4, 7, .013), (a('DACH'), 5, .013), (TS[3] - 1.4, 6, .012), (TS[4] - 1.4, 7, .013), (a('K13', -.2), 9, .016)): x = filt(k('geigen_steigen_1'), 200, 5000); x = x/np.sqrt((x**2).mean()); i = np.argmax(np.convolve(x**2, np.ones(4800)/4800, 'same')); q = x[max(0, i - int(d*SR)):i]; leg(mus, t1 - len(q)/SR, rand(q, 1.5, .10)*np.linspace(.2, 1, len(q)), g)
# ================================================================ Herz und Atem in jeder Angstszene
hrz = np.zeros((N, 2)); HERZ = []; HP = np.zeros(N); HG_ = float(os.environ.get('HERZ', .40))
def schlaege(n, paar):
    x = k(n); q = SR//100; L = 10*np.log10((filt(x, 250, 9000)[:len(x)//q*q].reshape(-1, q)**2).mean(1) + 1e-9); p = find_peaks(L, height=L.max() - 14, distance=8)[0]*.01; r = []
    for u, v in zip(p[:-1], p[1:]):
        if v - u < paar and u > .1 and v + .25 < len(x)/SR: y = filt(rand(x[int((u - .07)*SR):int((v + .16)*SR)], .02, .07), 40, 12000); r.append((y/np.sqrt((filt(y, 250, 9000)**2).mean())*.12, v - u))
    return r
HS = [schlaege('herzschlag_handy', .30), schlaege('herzrasen_handy', .20)]
def herz(t0, t1, p0, p1, g0, g1):
    t = t0; i = 0
    while t + .33 <= t1: r = (t - t0)/(t1 - t0); pz = p0 + (p1 - p0)*r**1.3; A_ = HS[int(pz < .62)]; y, d_ = A_[(i*5 + 2) % len(A_)]; leg(hrz, t - .07, y, HG_*(g0 + (g1 - g0)*r)); HERZ.append([round(t, 3), round(t + d_, 3), t1]); t += pz; i += 1
    HP[:] = np.maximum(HP, np.interp(T, [t0 - .6, t0 + 1.2, t1 - .02, t1 + .1], [0, 1, 1, 0]))
VOR = [1.4, 1.2, 1.2, 1.5, 1.4, 1.7]
for q in ((a('E10', 1.0), a('ANKUNFT', -.1), .78, .55, .6, .95), (a('K5'), a('E12', 1.5), .80, .66, .6, .85), (a('K6', -.6), TS[0] - VOR[0], .70, .46, 2.3, 1.35), (a('SCHUH'), a('EIN2', 2.), .60, .38, .8, 1.2), (a('AUFST'), TS[1] - VOR[1], .66, .40, .7, 1.15), (a('DACH', .3), a('GAS', .2), .44, .50, 1.45, 1.1), (a('E24', 1.8), TS[3] - VOR[3], .62, .45, .7, 1.1), (TS[3] + 2., e('E26'), .42, .60, 1.1, .8), (w('E28', 8), TS[4] - VOR[4], .66, .42, .7, 1.15), (TS[4] + 2.05, a('E33', -.5), .50, .60, 1.0, .75), (a('RENN'), a('EIN3', 1.5), .42, .50, 1.0, .8), (a('AUGEN', .6), a('E36'), .80, .60, .6, .85), (a('E37'), TS[5] - VOR[5], .60, .36, .8, 1.25)): herz(*q)
json.dump([q[0] for q in HERZ], open(B + '/herz.json', 'w'))
for t0, t1, n, g in ((a('FLUCHT', 1.5), a('FLUCHT', 8), 'keuchen_frau', .10), (a('RENN', 2.7), a('EIN3', 2.6), 'keuchen_frau', .10), (a('EIN2', .1), a('E17', .4), 'keuchen_frau', .08), (a('SPION', .3), a('SPION', 3.), 'atem_frau', .07), (a('TROPF', .2), a('TROPF', 2.1), 'atem_frau', .07), (a('KLACK', 1.3), a('K13', -.1), 'keuchen_frau', .10)): x = st(n, .5, .5 + t1 - t0, .3, .4); leg(fx, t0, norm(filt(x, 200, 7000)), g)
for t, i in ((a('UMDREH', .5), 1), (a('FLUCHT', .1), 2), (TS[3] + .5, 3), (a('KLO', .4), 1)): leg(fx, t, norm(k('erschrecken_%d' % i)), .20)
# ================================================================ Schreckmomente: davor Stille
for q, (t, v) in enumerate(zip(TS, VOR)):
    for z in (mus, at, fx, hrz): stille(z, t, v - .25, .25, .10 if z is at else .0)
    A_ = [k('schreck_schlag_%d' % (1 + q % 2)), k('schrei_verzerrt_%d' % (1 + q % 2)), k('geigen_reissen_%d' % (1 + q % 2)), k('knochen_brechen_%d' % (1 + q % 2))]; gr = [1.18, 1.18, 1.18, 1.18, 1.14, 1.42][q]
    if q == 1: A_.append(k('koerper_faellt_1'))
    if q == 4: A_ += [k('faust_tuer_1')]
    if q == 5: A_ += [k('schrei_verzerrt_1'), k('kehle_roecheln_1')]
    schlag(sch, t, A_, [gr]*len(A_))
S1 = TS[5]; schlag(sch, S1 + 1.10, [k('knochen_brechen_1'), k('schrei_verzerrt_1'), k('geigen_reissen_1')], [.8]*3); schlag(sch, S1 + 2.27, [k('schreck_schlag_1'), k('schrei_verzerrt_2'), k('biss_knacken_1')], [1.0]*3)
t = np.interp(T, [S1 + 2.9, a('WEIT') + .10], [1, 0]); sch *= np.where(T > S1 + 2.5, t, 1)[:, None]   # Schrei reisst ab, dann nur noch Regen
for i, t0 in enumerate((a('KLO', .62), a('KLO', 1.12))): tr(t0, hall(st('faust_tuer_2', 0, .5, .002, .2), .4, 2200, .2), .42, 'Klopfen', pruef=False)
leg(fx, a('WEIT', .2), st('auto_innen', 2, 7, .3, 3.5), .10, .1); leg(fx, a('WEIT', 1.0), st('motor_start_2', 2.4, 4.6, .3, 1.5), .04, .1)
# ================================================================ Zusammen: Umgebung und Musik weichen der Stimme
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .84*np.clip(h/.030, 0, 1); leiser = (1 - .55*HP)[:, None]
HG = fx*(.18 + .82*duck[:, None]) + at*duck[:, None]*leiser + mus*np.clip(1.3*duck - .30, .10, 1)[:, None]*leiser ; RUH = np.zeros(N)
for q, z in Z.items():   # jeder Satz mindestens 19 dB ueber Umgebung, Musik und Geraeuschen
    if z.get('w'): i0, i1 = int(z['a']*SR), int(z['b']*SR); v = 20*np.log10(np.sqrt((sp[i0:i1]**2).mean())*.92/(np.sqrt((HG[i0:i1]**2).mean()) + 1e-9)); RUH = np.minimum(RUH, np.interp(T, [z['a'] - .25, z['a'], z['b'], z['b'] + .3], [0, 1, 1, 0])*min(0, v - 19.5))
HG = HG*10**(RUH/20)[:, None] + hrz*(.58 + .42*duck[:, None]); m = sp*.92 + HG; L2 = np.sqrt(np.clip(fftconvolve((m**2).sum(1), np.hanning(12000)/np.hanning(12000).sum(), 'same'), 1e-12, None)); GR = np.sqrt((L2[L2 > .3*np.median(L2[h > .02])]**2).mean())*1.05; m *= np.minimum(1, (GR/L2)**.7)[:, None]   # laute Silben sanft herunter, damit der Schreck darueber steht
ML = moment(m); mi = ML[ML > ML.max() - 25]; grenze = 10*np.log10((10**(mi/10)).mean()) + .3; gr = -np.clip(ML - grenze, 0, 9)*.97; gr = np.convolve(np.minimum.reduce([np.roll(gr, q) for q in range(-6, 7)]), np.hanning(13)/np.hanning(13).sum(), 'same'); m = m*10**(np.interp(T, np.arange(len(gr))*.01, gr)/20)[:, None]; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w')); json.dump(TS, open(B + '/schreck.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); print('Schrecks', ' '.join(f'{q:.2f} {n};' for q, n in zip(TS, NAME)))
V = {q: db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db((HG - hrz*(.58 + .42*duck[:, None]))[int(z['a']*SR):int(z['b']*SR)]) for q, z in Z.items() if z.get('w')}; print('Stimme ueber Hintergrund dB:', ' '.join(f'{q}:{v:.0f}' for q, v in V.items()))
print('Hintergrund je 2 s:', ' '.join(f'{db((HG + sch)[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
