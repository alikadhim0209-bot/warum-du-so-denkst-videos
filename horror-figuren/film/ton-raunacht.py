"""Ton fuer "Mach kein Licht an": Stimmen, dazu nur echte Aufnahmen aus klaenge/ im privaten Repo (Schnitt, Filter, Tonhoehe, Hall; nichts erzeugt).
Der Zug kuendigt sich mit Kuhglocken an; wenn sie im Hof halten, bricht das Laeuten ab und es ist rund zwei Sekunden fast still.
KL=/pfad/klaenge python3 film/ton-raunacht.py <build>  ->  roh.wav, schreck.wav, fx.wav, ereignisse.json, dann schreckton.py misch   (vorher: node film/rn-zeiten.js <build> -> zeiten.json)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schritte import lade, filt, treffer, anschlag, Schritte, SR
import atem as AT
from schreckton import schlag, stille as leer
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; SC = ZT['s'] + [D]; N = int(D*SR)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); _k = {}
def k(n):
    if n not in _k: x = lade(f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, int(ein*SR)), max(1, int(aus*SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus); norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); sch = np.zeros((N, 2)); EV = []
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
for t, n, g, p in ((a('E1', .95), 0, .10, -.2), (w('E1', 5), 1, .10, .2), (w('E3', 14, .1), 2, .11, 0), (w('E3', 15, .3), 3, .10, .1), (ZT['hoch'] - .42, 4, .035, 0)): tr(t, knack[n % len(knack)], g, None, p)
leg(fx, ZT['mund'] - .15, norm(filt(st('stoff', .95, 1.5, .05, .25), 250, 4500)), .06)
# ---- Alle schauen gleichzeitig hoch: ein einziger dumpfer Schlag, Felle rascheln
leg(fx, ZT['hoch'], norm(filt(st('stoff', .85, 1.5, .02, .3), 150, 1700)), .10)
# ---- Treppe: jeder Schritt genau auf der Stufe
S = Schritte(KL); L = [[t, 'resi', 'Left' if i % 2 else 'Right', 'treppe', 'joggen'] for i, t in enumerate(ZT['stufen']) if t < schn(a('E7'))]; EV += S.setze(fx, L, boden='treppe', laut=.115)
# ---- Stube: Glut im Kachelofen ganz leise, Tuch, Maske auf dem Tisch, Haende
o0 = schn(a('E7')); tu = schn(a('TUER')); of = rms(filt(k('turm_ofen'), 180, 5200)); teppich(fx, of, o0, a('HEBT'), [(o0, 1), (a('D0'), .7), (a('HEBT'), .5)], .0050, 1, -.4, .3, .4)
leg(fx, a('HEBT', .08), norm(filt(st('stoff', .1, .9, .1, .3), 200, 3800)), .065); m0 = schn(a('HEBT', .74)); m1 = schn(a('O1', -.12)); km = norm(rand(filt(k('kauen_nass_2')[int(.1*SR):int((.1 + m1 - m0)*SR)], 150, 5200), .02, .10)); leg(fx, m0, km, .10)
hz = norm(filt(st('schritt_holz_2', max(0, anschlag(k('schritt_holz_2')) - .02), anschlag(k('schritt_holz_2')) + .22, .002, .12), 160, 2600)); tr(a('O1', .50) - .02, hz, .16, 'Maske liegt auf dem Tisch')
# ---- Kammertuer: Finger kratzen ueber die Diele
kr = k('kratzen_1'); i0 = anschlag(kr); tr(ZT['hand'], norm(rand(filt(kr[int(max(0, i0 - .02)*SR):int((i0 + .80)*SR)], 250, 5200), .002, .12)), .13, 'Finger kratzen am Boden', .35)
# ---- Haustuer geht auf: Knarren, Wind, die Glocken stehen davor
tw = ZT['wand']; auf = norm(filt(st('tuer_knallt', max(0, anschlag(k('tuer_knallt')) - .02), anschlag(k('tuer_knallt')) + .9, .002, .5), 60, 7000))
nk = k('knochen_brechen_2'); tr(ZT['neig'], norm(filt(rand(nk[int(max(0, anschlag(nk) - .01)*SR):int((anschlag(nk) + .5)*SR)], .002, .2), 150, 7000)), .30, 'Alle Koepfe rucken zur Seite')
sh = k('schritt_holz_3'); [tr(q, norm(filt(rand(sh[int(max(0, anschlag(sh) - .01)*SR):int((anschlag(sh) + .35)*SR)], .002, .2), 45, 1800, )), g_, 'Schwerer Schritt ueber die Schwelle') for q, g_ in zip(ZT['tritte'], (.30, .42, .36))]
# das Horn schabt am Tuersturz entlang, Schnee rieselt
sa, sb = ZT['schab']; hs_ = k('klassentreffen_schrank_schrammt'); hs_ = np.interp(np.arange(0, len(hs_) - 1, .82), np.arange(len(hs_)), hs_); hs_ = norm(rand(filt(hs_[int(1.2*SR):int((1.2 + sb - sa)*SR)], 180, 4800), .03, .16)); kr_ = norm(rand(filt(kr[int(max(0, i0 - .02)*SR):int((i0 - .02 + sb - sa)*SR)], 300, 5600), .02, .14)); tr(sa, hs_, .20, 'Horn schabt am Tuersturz', .1); tr(sa + .04, kr_, .13, None, .1)
leg(fx, sa + .30, norm(rand(filt(k('schritte_schnee_1')[int(.3*SR):int(1.2*SR)], 1500, 8000), .1, .5)), .035, .1)
e10 = schn(a('E10')); wd = rms(filt(k('wind'), 160, 1800)); teppich(fx, wd, ZT['tuer'] + .1, e10 + .5, [(ZT['tuer'], 0), (ZT['tuer'] + .7, 1), (e10, .7), (e10 + .5, 0)], .022, 3); teppich(fx, ZUG, ZT['neig'], e10 + .2, [(ZT['neig'], .15), (ZT['tritt'], 1), (e10 + .2, .5)], .10, 1.0, 0, .02, .3); tr(ZT['tritt'] + .06, hall(EIN[:int(1.3*SR)], .3, 3000, .1), .22, None, .1)
for i, t in enumerate((w('E9', 2, -.35), a('E10', 1.2), a('E10', 3.6), a('E10', 5.0))): tr(t, knack[(i + 2) % len(knack)], .045, None, (.4, -.4)[i % 2])
teppich(fx, DUMPF, e10, schn(a('E11')), [(e10, .25), (a('E10', 4), .5), (a('E11'), .9)], .010, 7, 0, .4, .3)
# ---- Schluss: kein Atem mehr, das Holz waechst, hinter ihr knarrt die Diele, dann Oma
se = schn(a('SCHLUSS')); di = filt(k('diele_knarrt'), 200, 3400); i1 = anschlag(k('diele_knarrt')); di = norm(di[max(0, int((i1 - .03)*SR)):])
for t, n, g in ((a('E11', 2.0), 0, .07), (a('E11', 2.9), 1, .08), (a('E11', 3.6), 2, .08), (se - 1.05, 3, .05), (se - .55, 4, .05), (se - .12, 5, .05), (se + .22, 1, .055), (se + .48, 3, .055), (se + .70, 0, .06), (se + .92, 4, .06), (se + 1.10, 2, .055)): tr(t, knack[n % len(knack)], g, None, -.25)
tr(se - .80, rand(di[:int(.7*SR)], .002, .3), .04, None, .4)
# ---- Jede Maske hat leise eigene Laute (GM = Ordner mit Klaengen der gemeinsamen Sammlung), beim Tueroeffnen und Kopfrucken naeher
GM = os.environ['GM']; gm = lambda n: filt(lade(f'{GM}/{n}.mp3'), 70, 4200); wes = np.zeros((N, 2)); ZR = [rms(gm('monster-zombie_ruhig')), rms(gm('monster-zombie_ruhig_2')), rms(filt(k('atem_schacht_2')[:int(5*SR)], 60, 3000))]
def tief(x, f): return np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)   # langsamer = tiefer
def laut_(t0, t1, i, f, g, ab=.3, pan=0.): x = tief(ZR[i], f)[int(ab*SR):]; n = min(len(x), int((t1 - t0)*SR)); leg(wes, t0, rand(x[:n], min(.25, (t1 - t0)*.3), min(.35, (t1 - t0)*.4)), g, pan)
for t0, t1, i, f, g, ab, pan in ((.5, s2, 2, .70, .013, .2, .3), (s1, SC[3], 0, .74, .024, .2, 0), (SC[3], SC[4], 1, .62, .024, .4, 0), (SC[4], SC[5], 2, .60, .024, .2, 0), (SC[9], SC[10], 1, .92, .022, .6, .1), (SC[13], SC[14], 0, .60, .024, .8, 0), (SC[14], SC[15], 1, .70, .030, .2, 0), (SC[16], halt - .1, 0, .66, .022, 1.5, 0),
    (ZT['hoch'] + 1.6, a('E6', -.1), 1, .58, .020, .3, 0), (ZT['neig'] - .25, ZT['tritt'] + .5, 0, .56, .050, .2, -.1), (ZT['neig'] + .05, e10 + .1, 1, .66, .036, .3, .4)): laut_(t0, t1, i, f, g, ab, pan)
tk = rms(filt(k('wanduhr'), 250, 7000)); teppich(fx, tk, SC[6] - .5, SC[7] + .6, [(SC[6] - .5, .2), (SC[6], 1), (SC[7], 1), (SC[7] + .6, .2)], .022, .4)   # Wecker tickt
sm = k('klassentreffen_schrank_schrammt'); m2 = a('O1', 1.35); tr(m2, norm(rand(filt(sm[int(1.2*SR):int(2.1*SR)], 220, 3200), .08, .2)), .085, 'Maske wird geschoben')
leg(fx, a('O1', .95), norm(filt(st('stoff', .85, 1.4, .05, .25), 250, 3800)), .05); leg(fx, ZT['hand'] - .28, norm(filt(st('stoff', .9, 1.35, .05, .2), 250, 3200)), .045, .3)
ol = lade(f'{GM}/mensch-lachen_leise_oma.mp3'); io = anschlag(ol/np.abs(ol).max()); leg(fx, e('O1', -.02), hall(norm(rand(filt(ol[max(0, int((io - .03)*SR)):][:int(.75*SR)], 160, 5000), .01, .35)), .32, 3000, .09), .075)   # Oma schmunzelt, waehrend an der Kammer schon gekratzt wird
# ---- Atem: nur wo man ihn sieht (Wolken), nach der Treppe Keuchen
ein, aus = AT.zerlege(lade(f'{KL}/keuchen_frau.ogg')); r = np.random.default_rng(4)
def puste(t, d, g):
    s, m = aus[int(r.integers(len(aus)))]; s = filt(s, 350, 4200); leg(at, t + d*.45 - m/SR, s, g); s, m = ein[int(r.integers(len(ein)))]; s = filt(s, 400, 5000); leg(at, max(0, t - .32 - m/SR), s, g*.45)
F = [(s2, s1, .035), (w('E2', 17), s3, .05), (wi, z5, .035), (s4, schn(w('E4', 13)), .060), (schn(a('E6')), schn(a('LAUF')), .080), (schn(a('LAUF')), o0, .11), (o0, o0 + 1.6, .075), (schn(a('E8')), schn(w('E8', 5)), .075), (schn(w('K0', 6)), tu, .07)]
for t, d, _ in ZT['hauch']:
    for t0, t1, g in F:
        if t0 - .05 < t < t1 - .1 and not a('D0', -.4) < t < e('D0'): puste(t, d, g); break
[puste(t, .5, g) for t, g in ((e('D0', .08), .075), (e('E9', .06), .06))]
leg(at, a('E11', .02), norm(rand(filt(k('atem_frau'), 380, 3800)[int(.05*SR):int(.62*SR)], .01, .15)), .13)
# ---- Musik: ein tiefer Ton, nur an wenigen Stellen
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)])
def flaeche(t0, t1, kurve, g): teppich(mus, dr, t0, t1, kurve, g*.62, 0, 0, .3, .05)
flaeche(.05, hs, [(.05, .5), (4.7, 1), (a('E1'), .66), (e('E1'), .9), (hs, 0)], .013); flaeche(a('E3', 5), halt, [(a('E3', 5), 0), (w('E3', 14), 1), (a('E4'), .6), (halt - .3, .9), (halt, 0)], .013)
flaeche(ZT['hoch'], schn(a('E7')), [(ZT['hoch'], .6), (a('E6'), .9), (a('LAUF'), 1.5), (a('E7', -.1), 1.2), (a('E7'), .2)], .015); flaeche(a('E8', 1), schn(a('HEBT', .74)), [(a('E8', 1), 0), (a('E8', 3), .8), (a('HEBT', .74), 1.1)], .013)
flaeche(a('K0'), tu, [(a('K0'), .4), (a('E9'), .9), (tu, 1.2)], .013); flaeche(e10, a('E11'), [(e10, .5), (a('E10', 5), 1), (a('E11', -.1), 1.4), (a('E11'), 0)], .013); flaeche(a('E11', 1.2), e('SCHLUSS'), [(a('E11', 1.2), 0), (se - 1.2, 1.2), (se - 1.1, 0), (e('SCHLUSS'), 0)], .017)
# ---- Spannung den ganzen Film: Brummen, Herzschlag (wird schneller), schiefe steigende Geigen; vor jedem Schreck reisst alles ab
T1, T2, T3, T4 = ZT['hoch'] + .06, ZT['innen'], tw, ZT['oma'] + .02; TA_ = se - 1.15   # ab TA_ fast still
tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; hz_ = [rms(filt(k(f'herz_schneller_{i}'), 40, 2500)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
def bis(x, t0, t1, g, kurve=(.25, 1)): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(*kurve, n), .8, .06), g)   # die Aufnahme endet genau dort, wo es still wird
grund = [(0, 6, .010), (6, halt, .015), (a('E6'), T2 - 1.15, .015), (T2 + 2.2, T3 - 1.0, .017), (T3 + 1.6, TA_, .020)]
for i, (t0, t1, g) in enumerate(grund): teppich(mus, tp[i % 2], t0, t1, [(t0, .4), (t0 + 1.5, .8), (t1, 1.3)], g, 2 + i, 0, .5, .10)
bis(hz_[0], a('E3', 5), halt, .016); bis(ge[0], a('E4', -2), halt, .010); bis(hz_[1], a('E6', .1), a('E7', .3), .026, (.7, 1)); bis(ge[1], a('E6', 1), a('E7'), .014)
bis(hz_[0], a('O0', 1), T2 - 1.15, .022); bis(ge[0], a('E8', -.5), T2 - 1.15, .015); bis(hz_[1], a('KRATZ'), T3 - 1.0, .022, (.5, 1)); bis(ge[1], a('E9', -1.5), T3 - 1.0, .015); bis(hz_[0], T3 + 1.6, TA_, .028, (.35, 1)); bis(ge[0], a('E10', 1), TA_, .020)
for t, d in ((T1, 1.15), (T2, 1.1), (T3, .95), (T4, T4 - TA_)): leer(mus, t, d, .06); leer(at, t, d, .10)
puste(T1 - .95, .5, .030)   # nur ein leiser Atemzug
# ---- Schreckmomente: mehrere Aufnahmen uebereinander, genau auf dem Bild; der letzte ist der staerkste
def schreck(t, L, g, halten, weg, laut=None):   # leicht uebersteuert: dichter, damit es auch am Handy laut ist
    z = np.zeros((N, 2)); schlag(z, t, [k(q) if isinstance(q, str) else q for q in L], laut or [.65] + [1]*(len(L) - 1)); z = np.tanh(z*3.2)*.32; q = np.arange(N)/SR; z *= np.interp(q, [t + halten, t + halten + weg], [1, 0])[:, None]; sch[:] += z*g
holz = norm(filt(st('fenster_tuer_splittert', max(0, anschlag(k('fenster_tuer_splittert')) - .02), min(len(k('fenster_tuer_splittert'))/SR, anschlag(k('fenster_tuer_splittert')) + 1.6), .002, .5), 120, 8000)); fell = norm(filt(st('kauen_nass_2', .1, 1.6), 150, 5200))
schreck(T1, ['schreck_schlag_1', 'geigen_reissen_1', 'knochen_brechen_1', 'schrei_verzerrt_2'], .84, .75, 1.6); schreck(T2, ['schreck_schlag_2', 'geigen_reissen_2', 'knochen_brechen_2', fell], .95, .50, .7)
schreck(T3, ['schreck_schlag_1', auf, 'schrei_verzerrt_1', 'geigen_reissen_2', 'knochen_brechen_1'], .84, .55, 1.0); schreck(T4, ['schreck_schlag_2', 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_2', 'schrei_verzerrt_2', holz], 1., 1.3, 1.4, [.65, 1.1, 1.1, 1.2, 1, 1])
for t, n in ((T1, 'Alle schauen hoch'), (T2, 'Blick in die Maske'), (T3, 'Haustuer knallt an die Wand'), (T4, 'Omas Laecheln reisst auf')): EV.append([round(t, 3), n])
# Leiser Wind unter der Stille, damit es nie ganz tot ist
teppich(fx, filt(wl, 200, 1100), halt - .2, T1 + .15, [(halt - .2, 0), (halt + .6, 1), (T1 + .15, 1)], .0050, 9, 0, .3, .1)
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
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); sp *= np.clip(.062/np.maximum(h, 1e-6), None, 1)[:, None]**.75*1.4; duck = 1 - .5*np.clip(h/.05, 0, 1)   # laute Silben etwas zurueck, damit der Schreck Platz hat
from scipy.ndimage import maximum_filter1d, uniform_filter1d
md = 1 - .77*uniform_filter1d(np.clip(maximum_filter1d(h, int(.5*SR))/.03, 0, 1), int(.3*SR))   # Musik bleibt waehrend eines ganzen Satzes unten
sch *= (1 - .75*np.clip(h/.045, 0, 1))[:, None]
HG = fx*(.45 + .55*duck[:, None]) + wes*(1 - .62*uniform_filter1d(np.clip(maximum_filter1d(h, int(.25*SR))/.03, 0, 1), int(.2*SR)))[:, None] + at*duck[:, None] + mus*md[:, None]; m = sp*.92 + HG; assert np.isfinite(m).all(); aw = int(.22*SR); m[-aw:] *= np.linspace(1, 0, aw)[:, None]**1.5; sch[-aw:] *= np.linspace(1, 0, aw)[:, None]**1.5; m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); f_ = fx + sch; sf.write(B + '/fx.wav', f_/max(1, np.abs(f_).max()), SR, subtype='FLOAT'); json.dump(sorted([q[0], q[1]] for q in EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w')))
print('Musik unter Stimme dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db((mus*md[:, None])[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Stille', [round(q, 2) for q in stille], f'{db(m[int(stille[0]*SR):int(stille[1]*SR)]):.0f} dB'); print('Hintergrund je 2 s:', ' '.join(f'{db(HG[int(t*SR):int((t+2)*SR)]):.0f}' for t in range(0, int(D) - 1, 2)))
