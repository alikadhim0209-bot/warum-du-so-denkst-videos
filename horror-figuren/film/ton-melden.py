"""Ton fuer "Wer sich meldet": Stimmen, dazu nur echte Aufnahmen aus klaenge/ und klaenge-nutzer/ im privaten Repo (nichts wird erzeugt, nur geschnitten, gefiltert, gestimmt).
KL=/pfad/klaenge python3 film/ton-melden.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (vorher: node film/ml-zeiten.js <build>, FILM=melden node film/laufpruefe.js <build>)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import Schritte, lade, filt, treffer, anschlag, SR
from atem import atme
from scipy.ndimage import maximum_filter1d as spitze, uniform_filter1d as gleit
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KN = KL + '-nutzer'; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KN}/{n}.mp3' if os.path.exists(f'{KN}/{n}.mp3') else f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, min(len(x), int(ein*SR))), max(1, min(len(x), int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean()); tief = lambda x, q: np.interp(np.arange(0, len(x) - 1, q), np.arange(len(x)), x)
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
ab = lambda n, d, vor=.01, aus=.1: rand(k(n)[max(0, int((anschlag(k(n)) - vor)*SR)):int((anschlag(k(n)) + d)*SR)], .003, aus)      # ab dem Anschlag
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Schritte im Flur: Steinboden, Befallene schlurfen leiser aus der Ferne
SCH = Schritte(KL); SL = json.load(open(B + '/schritte.json')); KRANK = {'harmsz', 'ennoz', 'p', 'q', 'r', 's'}; ende = a('NAEHER')
nah = lambda t, wer: (.34 + .45*np.clip((t - ende)/(D - ende), 0, 1) if t >= ende else .75) if wer in KRANK else .6 if wer == 'harms' else 1.
lauf = np.zeros((N, 2)); PR = {}      # je Figur eine eigene Spur, damit tonpruefe.py jede einzeln messen kann (sonst verdecken sich die Tritte der Gruppe)
for wer in sorted({q[1] for q in SL}): x = np.zeros((N, 2)); E_ = SCH.setze(x, [q for q in SL if q[1] == wer], 'stein', .085, naehe=nah, seed=3 + sum(map(ord, wer))); lauf += x; PR['schritt_' + wer] = (x, E_)
if True: pass; fx += np.stack([hall(lauf[:, c], .8, 2600, .25)[:N] for c in (0, 1)], 1)
# ---- Knarren des Arms: Sehnen und Holz, tief gestimmt; Stoff spannt sich
knarz = norm(filt(tief(k('turm_eisen_knarrt')[int(.2*SR):int(1.65*SR)], .72), 90, 1900)); diele = norm(filt(tief(st('diele_knarrt', .75, 1.35, .01, .12), .62), 80, 2400)); stoff = norm(filt(k('stoff'), 300, 5200))
def arm(t, d, g, pan=0., q=1.): x = knarz if q == 1. else tief(knarz, q); leg(fx, t, rand(x[:int(d*SR)], .08, .25), g, pan); leg(fx, t, rand(stoff[int(.3*SR):int((.3 + min(d, 2.4))*SR)], .1, .3), g*.55, pan)
knack = [norm(filt(rand(k(n)[max(0, int((anschlag(k(n)) - .005)*SR)):int((anschlag(k(n)) + .10)*SR)], .002, .07), 220, 5200)) for n in ('knistern_1', 'kratzen_1', 'stuhl_1') if os.path.exists(f'{KL}/{n}.ogg')] or [norm(diele[:int(.09*SR)])]
def gelenk(t, g, n=3, ab_=.075, pan=0.): [treffer(fx, t + i*ab_*(1 + .25*(i % 2)), knack[i % len(knack)], g*(1 - .15*i), pan, .62 - .05*i) for i in range(n)]
# ---- Klassenraum: Leuchten summen, ein Stift, jemand kichert nicht: es ist still
nr = filt(k('neonroehre'), 90, 3800); summ = rms(nr[int(1.5*SR):int(7.4*SR)])
leg(fx, 0, rand(np.take(summ, np.arange(int(ZT['schock']*SR)), mode='wrap'), .02, .02), .0035)
kr = k('klassentreffen_kreide_schreibt'); leg(fx, .0, norm(filt(rand(kr[int(2.3*SR):int(2.75*SR)], .004, .1), 300, 6000)), .10, .15)
leg(fx, 1.25, norm(filt(st('stuhl_ruecken_1', .0, .5, .1, .2), 150, 2600)), .045, -.4); leg(fx, 1.70, stoff[int(.5*SR):int(1.5*SR)]*np.hanning(SR), .05, -.2)
# ---- SCHOCK bei 3,0: Schlag, Kreischen, Gelenke, Lampe
T = ZT['schock']; tr(T + .02, norm(filt(k('schreck'), 45, 8000)), .62, 'Arm schiesst hoch', pruef=False); leg(fx, T, norm(filt(k('schlag_tief')[:int(2.2*SR)]*np.linspace(1, 0, int(2.2*SR))**1.4, 30, 800)), .50)
EV.append([round(T + .02, 3), 'Arm schiesst hoch']); gelenk(T + .04, .34, 5, .055); arm(T + .15, 1.1, .20, -.1)
leg(fx, T + .20, norm(filt(st('klassentreffen_lampe_faellt', 1.36, 1.9, .004, .3), 180, 5200)), .16, -.3); leg(fx, T + .3, norm(rand(nr[int(.45*SR):int(1.9*SR)], .01, .3)), .10, -.2)
roech = norm(filt(tief(filt(k('atem_mann') if os.path.exists(f'{KL}/atem_mann.ogg') else k('keuchen_mann'), 90, 2600), .50), 60, 1500)); RO = lambda t, d, g, ab_=.2, pan=0.: leg(at, t, rand(np.take(roech, np.arange(int(ab_*SR), int((ab_ + d)*SR)), mode='wrap'), .15, .4), g, pan)
RO(T + .5, 1.8, .22); gelenk(T + 1.22, .30, 4, .06); arm(T + 1.25, .8, .12)
# ---- Stuehle, naechster Arm
leg(fx, a('R0', -.1), norm(filt(st('stuhl_ruecken_1', .3, 1.0, .03, .15), 120, 4200)), .10, .1)
t = ZT['noch']; arm(t, 1.6, .15, -.3); gelenk(t + .82, .20, 3, .07, -.3); arm(t + .95, 1.5, .13, .4, 1.12); gelenk(t + 1.62, .16, 3, .07, .4); leg(fx, t + 1.3, norm(filt(k('stuhl_ruecken_1'), 120, 4600)), .20, -.2); leg(fx, t + 1.75, norm(filt(tief(k('stuhl_ruecken_1'), 1.15), 120, 4600)), .16, .3)
leg(at, t + .35, norm(filt(k('erschrecken_3')[int(.7*SR):int(1.5*SR)], 150, 6000)), .12, -.2)
# ---- Flucht: Tuer knallt, Atem zum Mund, Licht faellt Lampe fuer Lampe aus
F0 = a('FLUCHT'); leg(fx, F0 - .02, hall(ab('klassentreffen_fluegeltuer_knallt', 1.6, .02, .6), .9, 2600, .2), .34)
AT = [q for q in json.load(open(B + '/atem.json')) if q[1] - q[0] < .6]
for wer, s, g in (('frau', ['romy'], .075), ('mann', ['levin'], .075)): x = np.zeros((N, 2)); PR['atem_' + wer] = (x, atme(x, [q for q in AT if q[2] in s], wer, g, ordner=KL)); fx += x
aus = norm(filt(ab('lichtschalter_1', .10, .004, .06), 120, 5200)); bumm = norm(filt(k('turm_strom_aus')[int(.15*SR):int(1.3*SR)]*np.linspace(1, 0, int(1.3*SR) - int(.15*SR)), 40, 2200))
for i, t in enumerate(ZT['aus1']): tr(t + .16, aus, .24, 'Lampe aus', (-.2, .2, 0)[i]); leg(fx, t + .02, bumm, .22 + .05*i); leg(fx, t, norm(rand(nr[int(.45*SR):int(.75*SR)], .005, .05)), .08)
RO(ZT['aus1'][0] + .1, 1.8, .18); arm(ZT['aus1'][0] + .1, 1.5, .11, 0, .85)
# ---- Auskeuchen
for z, f, g in ((e('FLUCHT') + .02, 'keuchen_mann', .035), (e('L1') + .02, 'keuchen_frau', .035), (e('R1') + .05, 'keuchen_mann', .025)): leg(at, z, rand(norm(filt(k(f), 150, 5200))[int(1.0*SR):int(1.45*SR)], .06, .15), g*1.6)
# ---- Harms' Arm steigt unbemerkt
t = ZT['arm2']; leg(fx, t, stoff[:int(1.9*SR)]*np.hanning(int(1.9*SR)), .055, -.2); arm(t + .5, 1.45, .065, -.25, .9)
leg(at, a('H4', -.12), norm(filt(k('erschrecken_1')[int(.72*SR):int(1.15*SR)], 150, 5000)), .07)
z = a('ZIEHT'); arm(z + .1, 1.0, .15, 0, 1.1); gelenk(z + .48, .24, 3, .08); leg(fx, z + .3, stoff[int(.2*SR):int(1.0*SR)]*np.hanning(int(1.0*SR) - int(.2*SR)), .13)
W = ZT['wandel']; tr(W + .02, norm(filt(k('schreck')[int(.02*SR):], 45, 7000)), .42, 'Harms befallen'); leg(fx, W, norm(filt(k('schlag_tief')[:int(1.8*SR)]*np.linspace(1, 0, int(1.8*SR))**1.4, 30, 700)), .40); gelenk(W + .03, .30, 5, .06); RO(W + .35, 1.6, .24, .9); gelenk(W + .76, .26, 4, .06)
for i, t in enumerate(ZT['aus2']): tr(t + (0 if i == 0 else .16), aus, .22, 'Lampe aus', (.1, -.1)[i]); leg(fx, t, bumm, .24)
RO(ZT['aus2'][0] - .5, 2.4, .20, .5); arm(ZT['aus2'][0] + .1, 1.7, .10)
# ---- Tuer zur 13 a geht auf
leg(fx, a('L3', -.65), hall(norm(filt(st('tuer_knarrt', .35, 1.35, .05, .2), 120, 4200)), .7, 2600, .2), .15, -.3); leg(at, e('L3') + .05, norm(filt(k('erschrecken_2')[int(.5*SR):int(1.0*SR)], 150, 5200)), .045)
# ---- KLASSE: fast still; vier Koerper atmen im selben Takt, Regen
q0 = a('KLASSE'); RO(q0 + .3, 1.5, .10, .2, -.3); RO(q0 + 2.2, 1.6, .13, .2, .3); arm(q0 + 1.0, 1.4, .05, -.4, .8); gelenk(q0 + 2.9, .07, 2, .11, .4)
kt = ZT['koepfe']; [gelenk(kt + d, g, 4, .05, p) for d, g, p in ((0, .36, 0), (.03, .26, -.5), (.055, .26, .5), (.02, .2, .2))]; EV.append([round(kt, 3), 'Koepfe drehen']); leg(fx, kt, norm(filt(k('schlag_tief')[:int(2*SR)]*np.linspace(1, 0, int(2*SR))**1.6, 30, 600)), .36); RO(kt + .5, 2.0, .20, 1.0)
# ---- Tuer zu, dann Stoesse von innen
tr(ZT['zu'], hall(ab('tuer_knallt', .8, .01, .3), .8, 2600, .2), .55, 'Tuer zu', -.2)
fa = [ab('faust_tuer_1', .22), ab('faust_tuer_3', .22), ab('faust_tuer_2', .22)]
for i, t in enumerate(ZT['stoss']): tr(t + .01, hall(norm(filt(fa[i % 3], 50, 3200)), .7, 2000, .2), .34, 'Stoss gegen die Tuer', -.15, .82 + .05*(i % 3)); leg(fx, t + .02, norm(filt(ab('klassentreffen_schlaege_schrank', .3), 60, 1400)), .16, -.1)
ha = a('HALTEN'); RO(ha + .2, 2.6, .12, .3, -.3)
kratz = norm(filt(k('kratzen_1'), 400, 5200)); leg(fx, ha + 1.1, rand(kratz[int(.5*SR):int(1.5*SR)], .05, .3), .05, -.2)
tr(ZT['auf'] + .04, hall(ab('klassentreffen_fluegeltuer_knallt', 1.4, .01, .6), .9, 2400, .25), .36, 'Tuer fliegt auf')
# ---- Levins Arm
t = ZT['arm3']; leg(fx, t + .6, stoff[:int(2.0*SR)]*np.hanning(int(2.0*SR)), .065, -.2); arm(t + 1.55, 1.6, .075, -.25, .88)
arm(a('L7', .5), 1.3, .045, -.3, 1.05); gelenk(e('L7', .15), .10, 2, .10, -.3); arm(e('L8', .05), 1.2, .08, -.2)
# ---- Sie kommen: Schlurfen, Roecheln wird lauter; eine Lampe flackert
for i, t in enumerate(np.arange(ende + .3, D - 1.2, 1.55)): RO(t, 1.7, .05 + .15*(t - ende)/(D - ende), .2 + .6*(i % 3), (-.4, .3, -.1, .4)[i % 4])
for i, t in enumerate((ende + .5, ende + 2.1, a('WAHL', .4), a('WAHL', 1.9), a('WAHL', 3.6))): leg(fx, t, norm(rand(nr[int(.45*SR):int(.8*SR)], .005, .08)), .045, .1)
for i, t in enumerate((a('WAHL', 1.1), a('WAHL', 2.8), a('WAHL', 4.4))): gelenk(t, .13 + .03*i, 3, .08, (-.4, .2, 0)[i]); arm(t + .1, 1.0, .07 + .02*i, (-.4, .2, 0)[i], .9)
leg(fx, a('WAHL', .3), norm(filt(st('tuer_knarrt', .35, 1.6, .1, .3), 120, 3600)), .085, .4); leg(fx, a('WAHL', 3.0), norm(filt(tief(st('tuer_knarrt', .5, 1.5, .1, .3), .9), 120, 3600)), .06, .4)
for t in (ZT['a'], ZT['b']): tr(t, norm(filt(k('schlag_tief')[:int(.5*SR)]*np.linspace(1, 0, int(.5*SR))**2, 40, 1200)), .20, 'Antwort', (-.2 if t == ZT['a'] else .2), 1.3, pruef=False)
hz = k('herzschlag'); sl = norm(filt(rand(hz[:int(.75*SR)], .003, .2), 30, 600)); t = ZT['frage']; pause = 1.0
while t < D - .5: leg(fx, t, sl, .22 + .16*(t - ZT['frage'])/(D - ZT['frage'])); t += pause; pause = max(.56, pause - .06)
# ---- Musik: am Anfang keine (normaler Unterricht), ab dem Schock ein tiefer Ton, bei den Fluchten treibt sie
dr = rms(filt(k('drone_dunkel'), 34, 420)[2*SR:27*SR]); tiefm = rms(filt(k('The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe')[int(20*SR):int(70*SR)], 34, 900)); jagd = rms(filt(k('Horror_Chase_Music_-_Scary_Movie_Intense_Suspense_Instrumental_Royalty_Free')[int(24*SR):int(60*SR)], 40, 3200)); sts = filt(k('spannung_steigt'), 60, 5000)
def flaeche(x, t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(x, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .05, .05), g)
flaeche(dr, T, F0, [(T, .4), (T + 2.4, 1), (a('H2'), 1.2), (F0, 1.2)], .011)
flaeche(jagd, F0, e('FLUCHT', 1.2), [(F0, .7), (F0 + .3, 1), (e('FLUCHT', -.3), 1), (e('FLUCHT', 1.2), 0)], .045)
flaeche(dr, e('FLUCHT'), a('ZIEHT', 1.0), [(e('FLUCHT'), 0), (a('R1'), .9), (e('H3'), .6), (a('ARM2'), 1.2), (e('ARM2'), 1.8), (a('H4'), 1.0), (a('ZIEHT', 1.0), 1.8)], .012)
f2 = a('FLUCHT2'); flaeche(jagd, a('L2', -.1), e('FLUCHT2', .8), [(a('L2', -.1), .3), (f2, 1), (e('FLUCHT2', -.4), 1), (e('FLUCHT2', .8), 0)], .048)
flaeche(tiefm, a('L3'), a('KOEPFE', .28), [(a('L3'), .2), (a('KLASSE'), .8), (a('KLASSE', 2), 1.7), (e('KLASSE'), 1.1), (e('L4'), .9), (a('KOEPFE', .28), .2)], .012)
flaeche(jagd, a('L5', -.2), e('KOMMT'), [(a('L5', -.2), .5), (ha, .7), (ha + 2, 1), (a('KOMMT'), 1.0), (e('KOMMT', -.8), .8), (e('KOMMT'), 0)], .038)
flaeche(tiefm, a('L6'), D, [(a('L6'), 0), (a('ARM3'), .4), (e('ARM3'), 1.6), (e('L8'), 1.0), (e('NAEHER'), 1.5), (a('R6', .3), 1.0), (e('R7'), 1.3), (D - .5, 3.2), (D, 2.8)], .013)
n = min(len(sts), int(5.0*SR)); leg(mus, D - .15 - n/SR, rand(sts[:n] if len(sts) <= n else sts[int(.0*SR):n], .5, .05), .16)
n = int(1.6*SR); x = sts[:int(4.8*SR)][-n:]; leg(mus, a('KOEPFE', .28) - n/SR, rand(x, .5, .02), .07)
# ---- Stimmen: Klassenraum trocken, Flur hallt
sp = np.zeros((N, 2)); fl = int(F0*SR)
for nme, g, pan in (('harms', 1.0, .05), ('romy', 1.0, .04), ('levin', 1.0, -.05)):
    x = sf.read(f'{B}/spur_{nme}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x)))); x = filt(x, 75); y = x.copy(); y[fl:] = 0; v = x - y
    x = hall(y, .40, 3600, .07)[:N] + hall(v, .75, 2800, .11)[:N]; sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*g
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1); d2 = 1 - .90*np.clip(gleit(spitze(h, int(.45*SR)), int(.12*SR))/.04, 0, 1)
HG = fx*(-.1 + 1.1*duck[:, None]) + at*duck[:, None] + mus*d2[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w')); os.makedirs(B + '/pruef', exist_ok=True)
for q, (x, E_) in PR.items(): sf.write(f'{B}/pruef/{q}.wav', x, SR, subtype='FLOAT'); json.dump(sorted(E_), open(f'{B}/pruef/{q}.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); S_ = lambda x, z: x[int(z['a']*SR):int(z['b']*SR)]
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(HG, z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Stimme zu Musik dB:', ' '.join(f"{q}:{db(S_(sp, z)*.92) - db(S_(mus*d2[:, None], z)):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(S_(sp, z)):.0f}" for q, z in Z.items() if z.get('w')))
print('Ohne Stimme dB:', ' '.join(f"{q}:{db(S_(HG, z)):.0f}" for q, z in Z.items() if not z.get('w')))
