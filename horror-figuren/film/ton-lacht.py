"""Ton fuer "Wenn sie lacht, lach nicht mit": Stimmen, echte Aufnahmen aus dem privaten Ordner, Lacher aus lacht-klang.py (dieselben, die die Muender bewegen).
KL=<klaenge> ZK=<zentral> NEU=<lacht_*.wav> python3 film/ton-lacht.py <build> -> roh.wav, schreck.wav"""
import json, os, sys, numpy as np, soundfile as sf
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from schritte import lade, filt, anschlag, SR
from schreckton import schlag, stille as leer, moment
B = sys.argv[1]; KL, ZK, NEU = (os.environ[q] for q in ('KL', 'ZK', 'NEU')); P = json.load(open(B + '/plan.json')); Z = P['zeilen']; ZT = json.load(open(B + '/zeiten.json')); D = P['dauer']; SC = ZT['s'] + [D]; N = int(D*SR); _k = {}; T = np.arange(N)/SR
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i, d=0: Z[k]['w'][i]['a'] + d
def k(n):
    if n not in _k:
        f = next(q for q in (f'{KL}/{n}.ogg', f'{ZK}/{n}.mp3', f'{NEU}/lacht_{n}.wav') if os.path.exists(q)); x = lade(f); _k[n] = x/np.abs(x).max()
    return _k[n]
def rand(x, ein=.01, aus=.05): x = x.copy(); i, o = max(1, min(len(x)//2, int(ein*SR))), max(1, min(len(x)//2, int(aus*SR))); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o)**1.5; return x
norm = lambda x: x/np.abs(x).max(); rms = lambda x: x/np.sqrt((x**2).mean()); st = lambda n, t0, t1, ein=.01, aus=.05: rand(k(n)[int(t0*SR):int(t1*SR)], ein, aus)
def ab_(n, d, vor=.02, ein=.002, aus=.15): i = anschlag(k(n)); return norm(st(n, max(0, i - vor), min(len(k(n))/SR, i + d), ein, aus))
def hall(x, d=.5, hell=2600, g=.2): r = np.random.default_rng(2).standard_normal(int(d*SR)); h = filt(r*np.exp(-np.arange(len(r))/SR*6.9/d), 160, hell); h /= np.sqrt((h**2).sum()); y = np.pad(x, (0, len(h))); return y + g*fftconvolve(y, h)[:len(y)]
tief = lambda x, f: np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x)
fx, amb, wes, mus, sch, sti, hz_ = (np.zeros((N, 2)) for _ in range(7))
def leg(z, t, x, g, pan=0.):
    if t < 0: x = x[int(-t*SR):]; t = 0
    i = int(t*SR); x = x[:max(0, N - i)]; z[i:i+len(x), 0] += x*g*np.sqrt((1 - pan)/2)*1.414; z[i:i+len(x), 1] += x*g*np.sqrt((1 + pan)/2)*1.414
def tr(t, x, g, pan=0.): leg(fx, t - anschlag(x), x, g, pan)
def lauf(x, ab, n, ub=.6): u = int(ub*SR); y = np.concatenate([x[u:-u], x[-u:]*np.sqrt(1 - np.linspace(0, 1, u)) + x[:u]*np.sqrt(np.linspace(0, 1, u))]); return np.take(y, int(ab*SR) + np.arange(n), mode='wrap')
def teppich(z, x, t0, t1, kurve, g, ab=0, pan=0., ein=.04, aus=.06): n = int((t1 - t0)*SR); q = t0 + np.arange(n)/SR; leg(z, t0, rand(lauf(x, ab, n)*np.interp(q, *zip(*kurve)), ein, aus), g, pan)
S1, S2, S3, S4, KRG, TIPP, TP = (ZT[q] for q in ('S1', 'S2', 'S3', 'S4', 'KRG', 'TIPP', 'TP'))
idx = lambda t: max(i for i in range(len(SC) - 1) if SC[i] <= t + 1e-6)
KH = (w('E6', 3, .30), a('leer', 1.15))   # so lange sitzen die Kopfhoerer
def dumpf(x, t0, t1, bis=420):   # Welt durch die Kopfhoerer
    m = np.interp(T, [t0 - .05, t0 + .05, t1 - .05, t1 + .05], [0, 1, 1, 0]); y = np.stack([sosfilt(butter(2, bis, 'low', fs=SR, output='sos'), x[:, c]) for c in (0, 1)], 1); return x*(1 - m)[:, None] + .75*y*m[:, None]
# ---- Stimmen: Erzaehler nah. Die Saengerin hallt im Hof, vor der Tuer dumpf, durch den Spion naeher
def spur(n): x = sf.read(f'{B}/spur_{n}.wav')[0]; return np.pad(x, (0, max(0, N - len(x))))[:N]
leg(sti, 0, spur('erz'), 1.0)
G = spur('saengerin'); g1, g2, g3 = G*(T < a('E1')), G*((T > a('E1')) & (T < a('E12'))), G*(T >= a('E12'))
leg(sti, 0, hall(g1, 1.3, 3800, .42)[:N], .95, .15); leg(sti, 0, hall(filt(g2, 120, 3000), .8, 2600, .38)[:N], 1.05, .12); leg(sti, 0, hall(g3, .35, 5000, .14)[:N], 1.1, 0)
leg(sti, 0, spur('lene'), 1.0, -.05); leg(sti, 0, hall(spur('du'), .4, 3500, .16)[:N], .95, 0)
_h = np.sqrt(uniform_filter1d((sti**2).sum(1), int(.18*SR)) + 1e-12); _r = np.sqrt(np.mean(_h[_h > .1*_h.max()]**2)); _g = np.minimum(1, (.86*_r/_h))**.95; sti *= uniform_filter1d(_g, int(.03*SR))[:, None]
# ---- Lacher: genau an der Stelle, an der die Muender aufgehen
HU = json.load(open(os.path.join(H, '../web/lacht-huelle.json'))); L = {n: sf.read(f'{B}/lacher/{n}.wav')[0] for n in HU}; welt = np.zeros((N, 2))
la = lambda z, n, x, g, pan=0.: leg(z, HU[n]['t0'], x, g, pan)
la(welt, 'frau1', hall(L['frau1'], 1.4, 3400, .55), .30, .1); la(welt, 'petri', hall(L['petri'], .6, 3600, .25), .24, -.1); la(wes, 'lene', hall(L['lene'], .35, 5000, .12), .27, -.05)
la(wes, 'zweit', hall(.75*L['zweit'] + .5*norm(filt(tief(np.pad(L['zweit'], (0, SR)), 1.0), 90, 1400))[:len(L['zweit'])], .8, 4200, .30), .34, .1)
la(wes, 'spion', hall(filt(L['spion'], 90, 2600), .7, 2400, .35), .26, .1); la(wes, 'du', hall(L['du'], .4, 5000, .20), .30); la(wes, 'linie', hall(L['linie'], .4, 4500, .2), .30, .1)
# ---- der Chor waechst Fenster fuer Fenster
ch = rms(filt(k('chor'), 140, 5200)); teppich(welt, ch, a('E3', .3), a('anruf'), [(a('E3', .3), .05), (w('E3', 6), .35), (e('E3'), 1), (a('anruf'), .9)], .030, 1); teppich(welt, filt(ch, 80, 620), a('anruf'), a('E5'), [(a('anruf'), 1), (a('E5'), 1)], .022, 4)
teppich(welt, ch, a('E5'), a('kopf', -.1), [(a('E5'), .5), (w('E5', 9), .8), (e('chor'), 1.35)], .034, 6); teppich(welt, filt(ch, 80, 700), a('kopf', -.1), S1 - .9, [(a('kopf'), 1), (S1 - .9, 1)], .022, 9)
teppich(welt, filt(ch, 80, 700), a('leer', 1.1), e('leer'), [(a('leer', 1.1), .0), (a('leer', 1.2), .0), (e('leer'), .0)], .0, 3)
teppich(welt, filt(ch, 100, 1300), a('treppe'), a('S1', -.1), [(a('treppe'), .4), (e('treppe'), 1)], .022, 5); teppich(welt, filt(ch, 90, 620), a('weg', .2), e('weg'), [(a('weg', .2), .9), (e('weg'), .02)], .022, 8)
# ---- sie singt weiter, wenn keiner spricht (dieselbe Stimme, fern)
li = norm(g1[int(.3*SR):int(3.0*SR)]); fern = hall(filt(li, 180, 2600), 1.5, 2600, .7)
for t, g in ((a('E1', 1.6), .045), (a('E2', 1.5), .035), (a('E4', .1), .030), (a('E5', 3.6), .040), (S1 + 1.5, .10)): leg(welt, t, rand(fern[:int((w('E7', 5, -.05) - t)*SR)] if t > S1 else fern, .1, .1), g, .2)
# ---- Raumklang je Einstellung, nie ganz tot
wi = rms(filt(k('wind'), 100, 1300)); tp_ = rms(filt(k('wald_nacht_tropfen_1'), 200, 6000)); nr = rms(filt(k('neonroehre'), 60, 900)); in_ = rms(filt(k('wind'), 70, 420))
HOFB = [i for i in range(len(SC) - 1) if any(SC[i] <= t < SC[i+1] for t in (.1, a('E1', .1), a('E1', 2), a('E1', 5), a('E2', .5), a('auge'), a('E3', .5), a('E3', 5), a('E5', .5), a('E5', 5), a('chor', .5), S1, S1 + .8, a('E7', 1), a('E7', 3), S2, a('leer', .1), a('E9', .5), a('E9', 2)))]; BAD = [i for i in range(len(SC) - 1) if SC[i] >= a('E9', 3.0)]; TREP = [idx(a('treppe', .3)), idx(a('spion', .3)), idx(a('S2', .4)), idx(a('weg', .5))]
for i in range(len(SC) - 1):
    t0, t1 = SC[i], SC[i + 1]; q = lambda x, g, pan=0.: teppich(amb, x, t0, t1, [(t0, 1), (t1, 1)], g, t0 % 9, pan, .05, .05)
    if i in BAD: q(nr, .0042); q(in_, .003)
    elif i in TREP: q(nr, .0050, -.2); q(in_, .0040)
    elif i in HOFB: q(wi, .0085); q(tp_, .0040, .3)
    else: q(in_, .0055); q(tp_, .0012, -.4)
# ---- Fenster gehen an, Handy, Schublade, Kopfhoerer, Fuesse
ls = [norm(filt(ab_(f'lichtschalter_{i}', .12, aus=.08), 300, 9000)) for i in (1, 2, 4)]; tr(TP, ls[0], .20, -.2)
for j, t in enumerate(sorted(ZT['TA'])):
    if t > SC[8] - .5 and j % 3 == 0: tr(t, ls[j % 3], .045 + .012*(j % 4), .6*np.sin(j*2.1))
vb = norm(filt(k('handy_vibriert'), 60, 5000)); leg(fx, a('anruf', -.02), rand(vb[:int((TIPP - a('anruf'))*SR)], .01, .04), .17, .1); kl = norm(filt(k('telefon_klingelt'), 400, 6000)); leg(fx, a('anruf', .10), rand(kl[:int((TIPP - a('anruf', .10))*SR)], .01, .04), .075, .1)
ti = norm(filt(ab_('schritt_absatz_2', .06, aus=.04), 500, 6000)); tr(TIPP, ti, .16)
leg(fx, a('kopf', -.02), norm(filt(k('schublade_auf_1'), 80, 7000)), .30, .3); so = norm(filt(st('stoff', .85, 1.6, .04, .25), 180, 5000)); hz = norm(filt(ab_('tasse_1', .12), 300, 5000)); tr(a('kopf', 1.35), hz, .06, .3)
for t, g in ((ZT['S0H'], .09), (a('L0', -.1), .08), (w('L0', 8, .1), .10), (w('E6', 1), .10), (w('E6', 3, .2), .13), (a('leer', 1.05), .13), (KRG, .13), (KRG + .35, .10), (S1 - .1, .04), (a('D0', -.2), .08), (a('E11', .5), .08), (a('S3', -.1), .05)): leg(fx, t, so, g, .1)
bf = k('alltag-barfuss_fliesen'); bf = norm(filt(bf[max(0, int((anschlag(bf) - .02)*SR)):][:int(.30*SR)], 70, 4200)); r = np.random.default_rng(5)
def barfuss(t0, t1, je, g0, g1, br=.7):
    for t in np.arange(t0, t1, 1/je): leg(fx, t + r.uniform(-.04, .04), rand(tief(bf, r.uniform(.88, 1.15)), .003, .06), np.interp(t, [t0, t1], [g0, g1])*r.uniform(.7, 1.15), r.uniform(-br, br))
barfuss(a('E5', .6), a('E5', 6.0), 7, .05, .10); barfuss(a('treppe'), e('treppe', .1), 7, .05, .12); barfuss(a('weg', .1), e('weg', -.3), 6, .11, .02, .4)
# ---- Kopfhoerermusik: innen laut, dann ruecken wir hinaus und hoeren nur sein Herz
mk = rms(filt(k('musik-spiel_energie'), 60, 9000)); t0, t1 = w('E6', 4, -.05), S1 - 1.0; teppich(mus, mk, t0, t1, [(t0, 1), (w('E6', 7), 1), (w('E6', 7, .15), .55), (t1, .55)], .070, 4, 0, .02, .10)
teppich(mus, rms(filt(mk, 500, 5000)), a('leer', .1), a('leer', 1.6), [(a('leer', .1), 1), (a('leer', 1.05), .9), (a('leer', 1.25), .35), (a('leer', 1.6), .0)], .016, 9, .2)
hs, he = norm(k('herzschlag_handy')), norm(k('herzrasen_handy')); hk = lambda x, t0, t1, g: leg(hz_, t0, rand(np.resize(x, int((t1 - t0)*SR)), .15, .2), g)
hk(hs, a('E0', -.2), a('E0', 2.4), .14); hk(hs, w('E6', 7, .1), S1 - .1, .20); hk(hs, S1 + 1.0, S2 - .75, .20); hk(hs, a('treppe', .2), a('E8', 1.8), .20); hk(he, a('S2', 1.2), a('weg', 1.2), .24); hk(hs, w('E11', 1), a('D1', 2.6), .20); hk(hs, a('linie', 1.3), a('starr', .3), .20)
# ---- Atem
am = rms(filt(k('atem_mann'), 160, 3200)); ku = rms(filt(k('keuchen_mann'), 160, 3600))
for x, t0, t1, g in ((am, .05, a('E1'), .010), (am, a('kopf'), KH[0], .012), (am, a('leer', 1.2), a('treppe'), .013), (am, a('S1', -.2), a('spion', -.1), .012), (ku, a('S2', .1), a('weg'), .012), (am, a('weg'), a('E9'), .011), (am, a('E10'), a('E11', .4), .010)): teppich(wes, x, t0, t1, [(t0, .5), (t0 + .5, 1), (t1, 1)], g, 1 + t0 % 4, -.1, .15, .12)
# ---- Bad, zweiter Mund, Linie am Hals
wt = k('wassertropfen_1'); wt = norm(filt(wt[max(0, int((anschlag(wt) - .01)*SR)):][:int(.5*SR)], 300, 8000)); [tr(t, hall(wt, .5, 5000, .3), .09, .3) for t in (a('E10', -.35), a('E10', 1.35), a('E11', .3), a('starr', .25), a('starr', 1.15))]
ka = norm(filt(k('kauen_nass_1'), 150, 7000)); leg(wes, KRG + .2, rand(ka[int(.3*SR):][:int(.9*SR)], .1, .2), .10); leg(wes, S3 + .5, rand(ka[int(.8*SR):][:int(1.0*SR)], .1, .3), .13, .1); leg(wes, a('S3', .1), rand(ka[int(.3*SR):][:int(.6*SR)], .05, .1), .06)
leg(wes, a('spion', .1), rand(norm(filt(k('klinke_ruettelt'), 120, 6000))[:int(1.3*SR)], .02, .2), .14, .1)
# ---- Spannung: nur tiefe Toene und Teppiche, vor jedem Schreck weg
dr = rms(filt(k('drone_dunkel'), 34, 420)[int(2*SR):int(24*SR)]); tp = [rms(filt(k(f'spannung_teppich_{i}'), 45, 5000)) for i in (1, 2)]; ge = [rms(filt(k(f'geigen_steigen_{i}'), 160, 6500)) for i in (1, 2)]
for t0, t1, g, i in ((.02, a('E2'), .012, 0), (a('E2'), a('anruf'), .014, 1), (a('L0'), a('kopf'), .014, 0), (S1 + 1.0, S2 - .7, .014, 1), (a('treppe'), a('weg', .5), .016, 0), (a('weg', .5), e('weg'), .010, 1), (w('E10', 5), S3 - .6, .014, 1), (S3 + 1.0, a('starr', .2), .013, 0)): teppich(mus, tp[i], t0, t1, [(t0, .5), (t0 + 1, .8), (t1, 1.35)], g, 2 + i, 0, .3, .15); teppich(mus, dr, t0, t1, [(t0, .5), (t1, 1.2)], g*.75, 3*i, 0, .3, .12)
def bis(x, t0, t1, g): n = min(len(x), int((t1 - t0)*SR)); leg(mus, t1 - n/SR, rand(x[-n:]*np.linspace(.2, 1, n), .8, .06), g)
bis(ge[0], a('E3', 3), a('anruf'), .012); bis(ge[1], a('L0', 2), a('E4', 1.5), .010); bis(ge[0], w('E7', 5), S2 - .75, .012); bis(ge[1], a('E8'), a('S2'), .013); bis(ge[0], a('E11'), S3 - .65, .014)
sg = [norm(k(f'sog_schnitt_{i}')) for i in (1, 2, 3)]; [leg(fx, t - .35, rand(sg[j % 3][:int(.6*SR)], .1, .2), .035) for j, t in enumerate((a('E1', -.05), a('E5'), a('treppe'), a('E9')))]
welt = dumpf(welt, *KH); amb = dumpf(amb, *KH, 300)
# ---- SCHRECK
sc = k; fr = k('frau')
schlag(sch, S1, [sc('schreck_schlag_1'), sc('schrei_verzerrt_1'), sc('geigen_reissen_1'), sc('viele_muender_schrei_1')], [.80, .9, 1.0, .8])
schlag(sch, S2, [sc('schreck_schlag_2'), sc('schrei_verzerrt_2'), sc('geigen_reissen_2'), sc('maul_schnappen_1')], [.80, 1.05, 1.0, 1.0])
schlag(sch, S3, [sc('schreck_schlag_1'), sc('knochen_brechen_1'), sc('geigen_reissen_1'), sc('schrei_verzerrt_1')], [.80, .9, 1.0, 1.0])
schlag(sch, S4, [sc('schreck_schlag_2'), sc('schreck_schlag_1'), sc('viele_muender_schrei_1'), sc('schrei_verzerrt_2'), sc('schrei_verzerrt_1'), sc('maul_schnappen_1')], [.95, .75, 1.5, 1.25, 1.2, 1.0])
la(sch, 'ende', hall(L['ende'], .35, 6000, .15), .55*np.abs(sch).max())
for t0, t1 in ((S1 + .75, S1 + 1.20), (S2 + 1.3, S2 + 1.8), (a('E12', -.50), a('E12', -.05))): sch *= np.interp(T, [t0, t1, t1 + 6, t1 + 6.01], [1, 0, 0, 1])[:, None] if t1 + 6 < S4 and not any(t1 < q < t1 + 6 for q in (S2, S3)) else np.interp(T, [t0, t1, t1 + 2.5, t1 + 2.51], [1, 0, 0, 1])[:, None]
for z in (mus, amb, wes, fx, hz_, welt):
    for t, d in ((S1, .85), (S2, .55), (S3, .60), (S4, 1.45)): leer(z, t, d, .15, .0 if z is not amb else .30)
ei = norm(filt(tief(k('einatmen_nass_1'), .9), 200, 4000)); leg(wes, S1 - .6, rand(ei[:int(.45*SR)], .05, .1), .012, .2); leg(wes, S4 - 1.6, rand(ei[:int(.6*SR)], .05, .1), .012)
sch = np.tanh(sch/np.abs(sch).max()*2.6); sch *= np.interp(T, [S4 - .3, S4 - .2], [.93, 1.])[:, None]
i = np.interp(T, [D - .05, D - .005], [1, 0])[:, None]; roh = (sti + fx + amb + wes + mus + hz_ + welt)*i
for _ in range(3):   # nichts ausser dem Schreck wird viel lauter als der Durchschnitt
    m = moment(roh); laut_ = 10*np.log10(np.mean(10**(m[m > m.max() - 22]/10))); g = np.minimum(0, laut_ + 2.6 - m); g = -maximum_filter1d(-g, 9); g = np.interp(np.arange(N), np.arange(len(m))*480 + 240, 10**(g/20)); roh = roh*uniform_filter1d(g, int(.05*SR))[:, None]
sf.write(B + '/roh.wav', roh, SR); sf.write(B + '/schreck.wav', sch*i, SR)
for n, z in (('Stimme', sti), ('Geraeusch', fx), ('Raum', amb), ('Wesen', wes), ('Musik', mus), ('Herz', hz_), ('Welt', welt)): sf.write(f'{B}/t_{n}.wav', z, SR)
print('ok', D)
