"""Ton fuer "Wenn der Regen ueber dir verstummt": Stimmen, dazu nur echte Aufnahmen aus klaenge/ und klaenge-nutzer/ im privaten Repo.
Das Trommeln ist EINE Tonspur (web/modelle/dl-trommel.json, zusammengesetzt aus einzelnen echten Klopfern): am Abend und am Schluss liegt genau dieselbe. Regen nur, wo das Bild ihn zeigt; unter der Luke Stille.
KL=/pfad/klaenge python3 film/ton-dachluke.py <build>  ->  roh.wav, fx.wav, ereignisse.json   (zeiten.json vorher: node film/dl-zeiten.js <build>)"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve
from schreckton import schlag, stille
from schritte import lade, filt, treffer, anschlag, SR
B = sys.argv[1]; KL = os.environ.get('KL', '/home/user/claude-ai/klaenge'); KN = KL + '-nutzer'; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); SC = ZT['s'] + [P['dauer']]; D = P['dauer']; N = int(D*SR); TE = P['ende'] - .02; T1, T1E, T2, ZU, KLACK = ZT['z']
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
schn = lambda t: min(SC, key=lambda q: abs(q - t)); nach = lambda t: min(q for q in SC if q > t + .02)
_k = {}
def k(n):
    if n not in _k: x = lade(f'{KN}/{n}.mp3' if os.path.exists(f'{KN}/{n}.mp3') else f'{KL}/{n}.ogg'); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = int(ein*SR), int(aus*SR); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean())
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
fx = np.zeros((N, 2)); at = np.zeros((N, 2)); mus = np.zeros((N, 2)); EV = []
def tr(t, x, g, name, pan=0., tempo=1., pruef=True): treffer(fx, t, x, g, pan, tempo); EV.append([round(t, 3), name]) if pruef else None
def leg(z, t, x, g, pan=0.): i = max(0, int(t*SR)); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
# ---- Das Trommeln: weiche Fingerkuppen auf Kunststoff aus einzelnen Klopfern
KP = [('klopfen', .64), ('klopfen', 1.27), ('klopfen', .03), ('turm_klopfen', .42), ('turm_klopfen', .67), ('turm_klopfen', .90), ('turm_klopfen', 1.13), ('turm_klopfen', 1.38)]; PR = []
for n, t in KP: x = k(n); i = int(max(0, t - .02)*SR); q = filt(x[i:i + int(.17*SR)], 130, 1900); q = rand(q, .002, .11); PR.append(q[int(max(0, anschlag(q) - .004)*SR):]/np.sqrt((q**2).sum()))
TL = json.load(open(H + '/../web/modelle/dl-trommel.json')); spur = np.zeros((int(26*SR), 2)); r = np.random.default_rng(4); hoch = 1 + .34*(r.permutation(16)/15 - .35)
for t, f, g in TL: treffer(spur, t, PR[f % len(PR)], g**1.5*(1.25 if t in (.25, 1.02, 1.34, 4.86, 5.69, 6.02) else 1), (f % 8 - 3.5)*.07, hoch[f])
TR_ = []   # echte Wassertropfen ganz leise unter jedem dritten Schlag: am Abend klingt es nach Regen auf Kunststoff
for n, L_ in (('wassertropfen_1', (.22, 1.91, 3.6, 4.69, 5.42)), ('wassertropfen_2', (1.06, 4.21, 6.12, 8.06)), ('taxi_wassertropfen', (.63, 3.98, 8.41, 10.4))):
    for t in L_: q = k(n)[int((t - .03)*SR):int((t + .19)*SR)]; q = rand(filt(q, 300, 4200), .002, .12); TR_.append(q[int(max(0, anschlag(q) - .004)*SR):]/np.sqrt((q**2).sum()))
for i, (t, f, g) in enumerate(TL):
    if i % 3 == 1: treffer(spur, t, TR_[(i*5 + f) % len(TR_)], .30*g, (f % 8 - 3.5)*.07, 1 + .10*(i*7 % 5 - 2)/2)
spur = np.stack([hall(spur[:, c], .16, 2400, .28)[:len(spur)] for c in (0, 1)], 1); spur /= np.abs(spur).max()
def trommeln(t0, t1, g, blende=.02): n = min(int((t1 - t0)*SR), len(spur), N - int(t0*SR)); x = spur[:n]*g; o = int(blende*SR); x = x.copy(); x[-o:] *= np.linspace(1, 0, o)[:, None]; i = int(t0*SR); fx[i:i + n] += x
AUS, AUSL = ZT['aus2']; SPA = ZT['spalt']   # am Schluss werden dieselben Schlaege langsamer und bleiben stehen
trommeln(T1, T1E, .34); trommeln(T2, AUS, .36, .01)
spaet = lambda t: None if t <= AUS - T2 or t - (AUS - T2) >= AUSL/2*.985 else AUS + AUSL*(1 - np.sqrt(1 - 2*(t - AUS + T2)/AUSL))
sp2 = np.zeros((N, 2)); mx = None
for i, (t, f, g) in enumerate(TL):
    t1 = spaet(t)
    if t1: q = spur[int((t - .006)*SR):int((t + .16)*SR)].copy(); o = int(.05*SR); q[-o:] *= np.linspace(1, 0, o)[:, None]; q[:int(.003*SR)] *= np.linspace(0, 1, int(.003*SR))[:, None]; j = int((t1 - .006)*SR); q = q[:N - j]; sp2[j:j + len(q)] += q*.36*(1 - .35*(t1 - AUS)/AUSL); EV.append([round(t1, 3), 'Trommeln wird langsamer']) if g >= .9 else None
fx += sp2
for t, f, g in TL:
    for t0, t1 in ((T1, T1E), (T2, AUS)):
        if g >= .9 and t0 + t < t1 - .1: EV.append([round(t0 + t, 3), 'Fingertrommeln'])
# ---- Regen: nur in Bildern mit Regen
RG = rms(filt(k('regen_fenster'), 180, 9000)); off = 0
def regen(t0, t1, g, lo=None, hi=None, ein=.03, aus=.05):
    global off; n = int((t1 - t0)*SR); x = np.take(RG, np.arange(off, off + n), mode='wrap'); y = np.take(RG, np.arange(off + 7*SR, off + 7*SR + n), mode='wrap'); off = (off + int(5.3*SR)) % len(RG); i = int(t0*SR); n = min(n, N - i)
    for c, q in ((0, x), (1, y)): fx[i:i + n, c] += rand(filt(q, lo, hi), ein, aus)[:n]*g
regen(0, w('E0', 3), .038, None, 7000, .002, .5); regen(w('E0', 3) - .4, SC[1], .013, None, 2400, .4, .05)
s4 = schn(a('E4')); u4 = nach(s4); regen(s4, u4 + .62, .038, None, None, .04, .55); regen(s4, u4, .020, 1500, None, .05, .3)
s6 = schn(ZT['blitz'][0] + .1); regen(s6, schn(ZT['blitz'][1]), .026)
s9 = schn(a('E9')); regen(s9, nach(s9), .026, None, 4200)
for t0, t1, g, hi in ((schn(a('ANRUF', .62)), schn(a('D0')), .016, 2200), (schn(a('K1')), schn(a('D1')), .016, 2200), (schn(a('K2')), schn(a('KLICK')), .016, 2200), (schn(a('K3')), schn(e('K3', -2.15)), .016, 2200), (schn(e('K3', -2.15)), schn(w('K3', 6)), .038, 7000), (schn(w('K3', 6)), schn(a('STILL')), .016, 2200)): regen(t0, t1, g, None, hi)
# ---- Ankunft: Reifen auf Sand, steht; Riegel vier; Lampe aus
t0 = schn(a('E1')); tx = filt(k('taxi_haelt'), 60, 2600); leg(fx, t0 + .85, rand(tx, .5, .4), .085, -.1); leg(fx, t0, rand(filt(k('auto_innen')[int(9*SR):int(12.2*SR)], 45, 700), .3, 1.4), .06, -.1)
tr(t0 + 4.37, st('lichtschalter_2', 0, .3, .001, .15), .035, 'Scheinwerfer aus', -.3)
riegel = norm(hall(filt(k('riegel_1')[int(.60*SR):], 90, 9000), .18, 4200, .12)); tr(ZU, riegel, .46, 'vierter Riegel zu', .25); leg(fx, ZU - .55, norm(filt(st('stoff', .3, .9, .08, .2), 300, 6000)), .04, .2)
tr(schn(a('WETTER')) + .07, norm(filt(st('koerper_faellt_4', 0, .30, .002, .15), 60, 700)), .05, 'Handy liegt auf der Decke', pruef=False); tr(e('WETTER', -.28), st('lichtschalter_1', 0, .45, .001, .1), .20, 'Leselampe aus', .2)
leg(fx, schn(w('E2', 9)) + .22, norm(filt(st('stoff', .85, 1.75, .15, .3), 250, 5200)), .03); atf = filt(k('atem_frau'), 380, 3800); leg(at, e('E2', -.1), rand(atf[int(1.45*SR):int(2.95*SR)], .1, .4), .075)
# ---- Klack im Dunkeln: derselbe Riegel wie am Abend
tr(KLACK, riegel, .50, 'Klack, zweiter Riegel auf'); s3 = KLACK + .28; leg(at, s3 + .10, rand(atf[int(3.15*SR):int(4.7*SR)], .02, .4), .13)
# ---- Lampe an, Falten
s5 = schn(a('LAMPE')); tr(s5 + .37, st('taste_rekorder_1', 0, .14, .001, .06), .12, 'Lampe an'); leg(fx, s5, norm(filt(st('stoff', 1.0, 1.7, .08, .25), 300, 5200)), .07); leg(at, w('E5', 11, -.15) if len(Z['E5']['w']) > 11 else a('E5', 4), rand(atf[int(.05*SR):int(1.35*SR)], .1, .3), .045)
# ---- Blitze
for i, (t, n) in enumerate(zip(ZT['blitz'], ('blitz_4', 'blitz_1'))): tr(t, filt(k(n), 50, 9000), (.32, .24)[i], 'Blitz', (-.3, .2)[i]); leg(fx, t + .15, rand(filt(k('donner')[int(2.6*SR):int(6.6*SR)], 35, (1400, 700)[i]), .1, 1.6), (.085, .055)[i])
tr(ZT['blitz'][1], norm(filt(k('schlag_tief')[:int(1.6*SR)]*np.linspace(1, 0, int(1.6*SR))**1.5, 30, 700)), .20, 'x', pruef=False)
# ---- Ohr: nass, dreht sich nach
nass = lambda n, t: norm(filt(rand(k(n)[int(max(0, t - .01)*SR):int((t + .20)*SR)], .003, .1), 180, 4200)); s7 = schn(w('E7', 8)); N1 = [nass('wassertropfen_1', anschlag(k('wassertropfen_1'))), nass('wassertropfen_2', anschlag(k('wassertropfen_2')))]
schmatz = lambda t, g, pan=0.: [treffer(fx, t + d, N1[i % 2], g*q, pan, te) for i, (d, q, te) in enumerate(((0, .7, .55), (.13, 1, .48), (.30, .6, .62)))]
schmatz(a('OHR', .12), .16); EV.append([round(a('OHR', .12), 3), 'Ohr dreht sich']); leg(fx, a('OHR', .05), norm(filt(st('stoff', 1.5, 2.1, .1, .2), 120, 1500)), .06)
leg(at, w('E7', 3, .25), rand(filt(k('keuchen_frau'), 380, 4200)[int(4.55*SR):int(5.05*SR)], .02, .12), .06)
# ---- Langer Finger tastet am Riegel
kr = filt(k('stift_schreibt_1'), 250, 2600); s8 = schn(a('E8')); [tr(s8 + d, norm(rand(kr[int(q*SR):int((q + .16)*SR)], .004, .08)), .10, 'Finger tastet', .3, .8, pruef=False) for d, q in ((.95, 1.25), (1.25, 3.95), (1.52, 7.05))]
s0 = schn(w('E9', 4, .3)); leg(fx, s0 + .03, norm(filt(st('schluesselbund_2', 2.0, 2.75, .03, .2), 500, 8000)), .055, .15)
# ---- Decke, Tippen, Freiton, Klingeln, Abheben
leg(fx, schn(w('E9', 7)) + .02, norm(filt(st('stoff', .2, .9, .08, .3), 280, 5000)), .03); tr(ZT['tipp'], st('taste_rekorder_1', 0, .14, .001, .06), .12, 'Finger tippt aufs Handy')
fr = rms(filt(k('freiton_1')[int(.5*SR):int(1.45*SR)], 300, 3000)); leg(fx, ZT['tipp'] + .35, rand(fr, .03, .05), .035)
sk = schn(a('ANRUF', .62)); kling = rms(filt(k('telefon_klingelt'), 300, 9000)[int(.06*SR):]); n = int((a('K0', -.28) - sk)*SR); leg(fx, sk, rand(kling[:n], .004, .03), .055, .15); EV.append([round(sk + .02, 3), 'Telefon klingelt']); tr(a('K0', -.16), st('hoerer_ab', .85, 1.45, .005, .1), .24, 'Hoerer ab', -.1)
uh = filt(k('wanduhr'), 300, 7000)
for q0, q1 in ((sk, schn(a('D0'))), (schn(a('K1')), schn(a('D1'))), (schn(a('K2')), schn(a('KLICK'))), (schn(a('K3')), schn(e('K3', -2.15))), (schn(w('K3', 6)), schn(a('STILL')))): leg(fx, q0, rand(uh[int((q0 % 5)*SR):int((q0 % 5 + q1 - q0)*SR)], .03, .05), .035, .4)
leg(fx, schn(a('K1')) + .15, norm(filt(st('stoff', .95, 1.6, .08, .2), 300, 5000)), .05, .1); tr(schn(a('K2')) + .04, norm(filt(st('stuhl_1', .42, .85, .03, .15), 90, 5000)), .09, 'Krueger richtet sich auf', 0)
tr(schn(a('D1')) + .28, norm(rand(kr[int(3.95*SR):int(4.12*SR)], .004, .08)), .11, 'Finger haelt inne', .3, .8, pruef=False)
tr(ZT['aus'], st('taste_rekorder_1', 0, .14, .001, .06), .15, 'Lampe aus')
leg(fx, schn(a('K3')) + .45, norm(filt(st('stuhl_1', .5, 1.1, .1, .25), 90, 3500)), .05)
leg(at, a('STILL', .75), rand(atf[int(1.45*SR):int(2.3*SR)], .04, .18), .075)
# ---- dritter Riegel: beinahe lautlos, Ohr rueckt naeher
d0, d1 = ZT['dreh']; leg(fx, d0, norm(filt(st('stoff', 1.5, 2.3, .15, .3), 120, 1300)), .05, .3); tr(d1 + .012, riegel, .46, 'dritter Riegel springt auf', .3); schmatz(d1 + .05, .12, -.2)
leg(at, a('MUEDE', .1), rand(atf[int(1.45*SR):int(2.75*SR)], .15, .4), .085)
# ---- Schluss: letzter Riegel, die Luke hebt sich, das Ohr legt sich nass an, der Finger tippt aufs Kissen; sie atmet ruhig weiter
leg(fx, SPA['klack'] - .46, norm(filt(st('stoff', 1.5, 2.0, .1, .2), 120, 1300)), .05, .3); tr(SPA['klack'], riegel, .50, 'letzter Riegel auf', .2)
h0, h1 = SPA['hub']; kn = filt(k('tuer_knarrt'), 120, 5000); eh = np.sqrt(np.convolve(kn**2, np.ones(int(.8*SR))/int(.8*SR), 'valid')[::480]); i0 = int(np.argmax(eh))*480; leg(fx, h0, norm(rand(kn[i0:i0 + int((h1 - h0 + .1)*SR)], .06, .22)), .045, .05); EV.append([round(h0, 3), 'Luke hebt sich'])
leg(fx, SPA['ohr'] - .62, norm(filt(st('stoff', 1.5, 2.2, .15, .25), 120, 1500)), .08, -.1); schmatz(SPA['ohr'] - .12, .22, -.05); EV.append([round(SPA['ohr'] - .12, 3), 'Ohr legt sich an'])
weichk = norm(filt(st('koerper_faellt_4', 0, .22, .002, .14), 60, 900))
for i, t in enumerate(SPA['tapp']): tr(t, weichk, (.19, .16)[i], 'Finger tippt aufs Kissen', .2, 1.25); treffer(fx, t, PR[i], .055, .2, .8)
for i, t in enumerate((SPA['tapp'][0] - .75,)): leg(at, t, rand(atf[int((1.45, 3.15)[i]*SR):int((2.75, 4.5)[i]*SR)], .25, .5), .050)
leg(at, a('E11', .2), rand(atf[int(3.15*SR):int(4.6*SR)], .1, .4), .045)
# ---- Musik: ein tiefer Ton, nur an drei Stellen, am Schluss langsam mehr
dr = filt(k('drone_dunkel'), 34, 420); tief = rms(filt(k('The_Sound_From_Below_-_Horror_Ambience_-_Scary_Background_Music_-_Copyright_Safe')[int(20*SR):int(60*SR)], 34, 900))
def flaeche(x, t0, t1, kurve, g): n = int((t1 - t0)*SR); x = np.take(x, np.arange(n), mode='wrap'); z = t0 + np.arange(n)/SR; leg(mus, t0, rand(x*np.interp(z, *zip(*kurve)), .3, .02), g)
flaeche(rms(dr[int(2*SR):int(27*SR)]), a('LAMPE'), a('E9', -.1), [(a('LAMPE'), 0), (a('E5', 4), .5), (ZT['blitz'][0], .7), (ZT['blitz'][1], 1), (e('E7'), .8), (a('E9', -.6), .9), (a('E9', -.1), 0)], .017)
flaeche(tief, a('TOCK', .6), SPA['ohr'], [(a('TOCK', .6), 0), (a('E10', 3), .5), (a('E11'), .8), (a('MUEDE'), 1.1), (SPA['ohr'] - .4, 1), (SPA['ohr'], 0)], .016)
# ---- Spannung aus Angst: Brummen, Herzschlag, schiefe Geigen; nie im Buero, nie in der echten Stille unter der Luke
def naht(n1, n2, L=None): a_, b_ = rms(filt(k(n1), 34, 5000)), rms(filt(k(n2), 34, 5000)); q = int(2.5*SR); z = np.linspace(0, np.pi/2, q); return np.concatenate([a_[:-q], a_[-q:]*np.cos(z) + b_[:q]*np.sin(z), b_[q:]])   # zwei Aufnahmen weich ineinander
tp = naht('spannung_teppich_1', 'spannung_teppich_2'); hz = rms(filt(k('herz_schneller_1'), 34, 2500)); hz2 = rms(filt(k('herz_schneller_2'), 34, 2500)); gs = rms(filt(k('geigen_steigen_1'), 180, 7000)); gs2 = rms(filt(k('geigen_steigen_2'), 180, 7000))
S1, S2, S3 = ZT['blitz'][0], ZT['dreh'][1], round(SPA['knall'] + .04, 3); OH = round(SPA['ohr'] - .12, 3)   # die drei Schreckmomente: Blitz ueber dem Wesen, dritter Riegel springt auf, die Luke knallt auf
u5 = a('LAMPE'); flaeche(tp, a('KLACK', .9), schn(a('E4')) + .3, [(a('KLACK', .9), 0), (a('E3', 1.5), .8), (a('E4', -.2), 1), (schn(a('E4')) + .3, 0)], .010)
flaeche(tp[int(6*SR):], u5, S1, [(u5, 0), (a('E5', 3), .8), (S1, 1.5)], .010); flaeche(gs[max(0, len(gs) - int((S1 - u5 - 1)*SR)):], u5 + 1, S1, [(u5 + 1, 0), (S1, 1)], .008); flaeche(hz, a('E5', 1.2), S1, [(a('E5', 1.2), 0), (a('E5', 3), .7), (S1, 1.2)], .013)
flaeche(tp[int(15*SR):], a('E6', 1.6), a('E9', 5.3), [(a('E6', 1.6), 0), (a('E6', 3.5), 1), (w('E7', 8, -.5), 1), (w('E7', 8), .1), (a('E8', -.1), .1), (a('E8', .8), 1), (a('E9', 5.3), 0)], .010); flaeche(hz2, a('E8'), schn(a('ANRUF', .62)), [(a('E8'), 0), (a('E8', 1.5), .8), (schn(a('ANRUF', .62)), 1)], .013)
for q0, q1, z in ((schn(a('D0')), schn(a('K1')), 2), (schn(a('D1')), schn(a('K2')), 5), (schn(a('KLICK')), schn(a('K3')), 8)): flaeche(hz2[int(z*SR):], q0, q1, [(q0, .3), (q0 + .4, 1), (q1, .9)], .012)
flaeche(tp, a('STILL', .3), S2, [(a('STILL', .3), 0), (a('E10'), .8), (a('E11'), 1), (S2, 1.6)], .010); flaeche(hz, a('E10', 1), S2, [(a('E10', 1), 0), (a('E11'), .9), (S2, 1.1)], .013); flaeche(gs2[max(0, len(gs2) - int((S2 - a('E11', .3))*SR)):], a('E11', .3), S2, [(a('E11', .3), 0), (S2, 1.2)], .008)
flaeche(tp[int(9*SR):], S2 + .5, OH + .3, [(S2 + .5, 0), (a('E12', .6), 1), (SPA['klack'], 1.4), (OH, .8), (OH + .3, 0)], .010); flaeche(hz2[int(4*SR):], a('E12'), OH + .2, [(a('E12'), 0), (a('E12', 1), 1), (OH, 1.1), (OH + .2, 0)], .013); flaeche(gs[max(0, len(gs) - int((SPA['klack'] - a('E12', .5))*SR)):], a('E12', .5), SPA['klack'], [(a('E12', .5), 0), (SPA['klack'], 1.3)], .008)
flaeche(tp, TE + .9, D, [(TE + .9, 0), (TE + 1.8, 1), (D - .5, 1), (D, 0)], .012); flaeche(hz, TE + .9, D, [(TE + .9, 0), (TE + 1.6, 1), (D, .6)], .016)
zt = np.arange(N)/SR; sch = np.zeros((N, 2))   # jeder Schlag klingt ab, bevor weitergesprochen wird
for t, nr, L_, z0, z1 in ((S1, 1, [1.42, 1.36, 1.42, 1.28], .35, 1.0), (S2, 2, [1.32, 1.36, 1.40, 1.32], .30, .62), (S3, 1, [1.6, 1.5, 1.45, 1.4], 1.1, 2.6)):
    q = np.zeros((N, 2)); schlag(q, t, [k(f'schreck_schlag_{nr}'), k(f'schrei_verzerrt_{nr}'), k(f'geigen_reissen_{nr}'), k(f'knochen_brechen_{nr}')], L_)
    if t == S3: schlag(q, t + .05, [k('schreck_schlag_2'), k('schrei_verzerrt_2'), k('knochen_brechen_2')], [1.1, .9, 1.0])
    sch += q*np.interp(zt, [t + z0, t + z1], [1, 0])[:, None]
stille(mus, S1, .85, .3); stille(at, S1, .85, .2); stille(fx, S1, .6, .1); stille(mus, S2, .72, .25); stille(at, S2, .72, .2); stille(fx, S2, .60, .1); stille(mus, S3, 1.6, .3); EV = [q for q in EV if not (q[1] == 'Fingertrommeln' and S2 - .72 < q[0] < S2)]
leg(at, SPA['auf'] + .06, rand(atf[int(3.15*SR):int(3.72*SR)], .05, .2), .055); leg(fx, SPA['dreht'] + .05, norm(rand(kr[int(3.95*SR):int(4.30*SR)], .05, .15)), .035, .3)   # sie haelt die Luft an, der Finger dreht sich
# ---- Stimmen; am Telefon hoert man die unsichtbare Seite durch den Hoerer
sp = np.zeros((N, 2)); tel = lambda x: filt(filt(filt(filt(x, 300), 300), None, 3400), None, 3400)*1.5
sicht = {'K0': 'k', 'K1': 'k', 'K2': 'k', 'K3': 'k', 'D0': 'd', 'D1': 'd', 'D2': 'd'}   # wo man beim Sprechen ist (D1: in ihrem Wohnmobil)
for n, g, pan in (('erz', 1., 0), ('du', 1.15, -.05), ('krueger', 1.05, .05)):
    x = sf.read(f'{B}/spur_{n}.wav')[0]; x = x if x.ndim == 1 else x.mean(1); x = np.pad(x[:N], (0, max(0, N - len(x))))
    if n == 'erz': i, j, q = int(w('E6', 0, -.06)*SR), int(a('E6', 1.24)*SR), int(.14*SR); y = x[i:j].copy(); x[i:j] = 0; x[i + q:j + q] = y; x *= np.interp(np.arange(N)/SR, w('E5', 3) + np.array([-.1, .05, 1.0, 1.2]), [1, .8, .8, 1])*np.interp(np.arange(N)/SR, a('E11') + np.array([.05, .15, 1.0, 1.15]), [1, .86, .86, 1])*np.interp(np.arange(N)/SR, [a('LAMPE'), a('E5'), S1 - .2, S1, a('E10', -.5), a('E10'), S2 - .3, S2], [1, .89, .89, 1, 1, .94, .94, 1])   # Sprecher vor dem Schlag eine Spur leiser   # der Satz vom Blitz 0,14 s spaeter: davor bleibt es laenger still
    T = tel(x); x = filt(x, 75); x = hall(x, .24, 3600, .05)[:N] if n == 'erz' else hall(x, .30, 3000, .09)[:N] if n == 'krueger' else x
    if n != 'erz':   # hoert man die Stimme, waehrend das Bild auf der anderen Seite ist, dann durchs Telefon
        m = np.zeros(N); hk = [schn(a('ANRUF', .62)), schn(a('D0')), schn(a('K1')), schn(a('D1')), schn(a('K2')), schn(a('KLICK')), schn(a('D2')), schn(a('K3')), schn(a('STILL'))]; haus = [(hk[0], hk[1]), (hk[2], hk[3]), (hk[4], hk[5]), (hk[7], hk[8])]
        for q0, q1 in haus: m[int(q0*SR):int(q1*SR)] = 1
        m = np.convolve(m, np.ones(480)/480, 'same'); x = x*(m if n == 'krueger' else 1 - m) + T*((1 - m) if n == 'krueger' else m)
    sp += np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414*g
h = np.sqrt(np.clip(fftconvolve(sp.mean(1)**2, np.hanning(9600)/np.hanning(9600).sum(), 'same'), 0, None)); duck = 1 - .5*np.clip(h/.05, 0, 1)
HG = fx*(.5 + .5*duck[:, None]) + at*duck[:, None] + mus*(.4 + .6*duck[:, None]); m = sp*.92 + HG; assert np.isfinite(m).all(); m /= max(1, np.abs(m).max())
sf.write(B + '/roh.wav', m, SR, subtype='FLOAT'); sf.write(B + '/schreck.wav', sch, SR, subtype='FLOAT'); json.dump([S1, S2, S3], open(B + '/schreck.json', 'w')); sf.write(B + '/fx.wav', fx/max(1, np.abs(fx).max()), SR, subtype='FLOAT'); json.dump(sorted(EV), open(B + '/ereignisse.json', 'w'))
db = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9)
print('Abstand Stimme zu Hintergrund dB:', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]*.92) - db(HG[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w'))); print('Pegel Stimme', ' '.join(f"{q}:{db(sp[int(z['a']*SR):int(z['b']*SR)]):.0f}" for q, z in Z.items() if z.get('w')))
