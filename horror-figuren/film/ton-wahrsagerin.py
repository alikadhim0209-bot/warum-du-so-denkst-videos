"""Ton fuer "Keine Zukunft": Stimmen, Geraeusche aus ElevenLabs (klaenge/ im privaten Repo, eigene in <build>/klang), Musik des Nutzers (klaenge-nutzer/). Nichts wird selbst erzeugt, Aufnahmen werden nur bearbeitet (Hall, Filter, Blenden, Tonhoehe).
KLAENGE=<ordner[:ordner2]> NUTZER=<ordner> python3 ton-wahrsagerin.py <build> -> roh.wav"""
import json, sys, os, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
B = sys.argv[1]; SR = 48000; P = json.load(open(B + '/plan.json')); Z = P['zeilen']; SZ = json.load(open(B + '/szenen.json')); D = P['dauer']; N = int(D*SR); T = np.arange(N)/SR; R = np.random.default_rng(22)
a = lambda k, d=0: Z[k]['a'] + d; e = lambda k, d=0: Z[k]['b'] + d; w = lambda k, i: Z[k]['w'][i]['a']; schwarz = e('ENDE'); ganz = e('STILL'); K18 = a('STILL', 2.5); KN = a('KNALL', .15)
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
    return x
def glatt(x, ms): n = int(ms*SR/1000); k = np.hanning(n); return fftconvolve(np.pad(x, (n, n), 'edge'), k/k.sum(), 'same')[n:-n]
def kurve(p): p = np.array(p, float); return np.interp(T, p[:, 0], p[:, 1])
zeit = lambda d: np.arange(int(d*SR))/SR
rausch = lambda d: R.standard_normal(int(d*SR))
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def leg(t, x, g=1, pan=0, ziel=None):
    ziel = fx if ziel is None else ziel; i = max(0, int(t*SR)); x = x[:max(0, N - i)]
    if x.ndim == 1: x = np.stack([x*np.sqrt((1 - pan)/2), x*np.sqrt((1 + pan)/2)], 1)*1.414
    ziel[i:i+len(x)] += x*g
def hall(x, d=.7, hell=4500, g=.25): h = filt(rausch(d)*np.exp(-zeit(d)*6.9/d), 180, hell); h /= np.sqrt((h**2).sum()); return x + g*fftconvolve(x, h)[:len(x)]
lang = lambda x, d: np.pad(x, (0, int(d*SR)))
KD = os.environ.get('KLAENGE', '/home/user/claude-ai/klaenge').split(':'); ND = os.environ.get('NUTZER', KD[0] + '-nutzer'); KD += [B + '/klang']
KL = {}
def klang(n, a0=0., b0=None, tempo=1., ein=.01, aus=.05):   # Ausschnitt einer echten Aufnahme, tempo < 1 = tiefer und langsamer
    if n not in KL:
        p = next((f for d in KD for f in (f'{d}/{n}.ogg', f'{d}/{n}_1.ogg', f'{d}/{n}.wav') if os.path.exists(f)), None)
        if not p: raise SystemExit('Klang fehlt: ' + n)
        x, q = sf.read(p); x = x if x.ndim > 1 else np.stack([x, x], 1)
        if q != SR: i = np.arange(0, len(x) - 1, q/SR); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
        KL[n] = x/np.abs(x).max()*.7
    x = KL[n][int(a0*SR):None if b0 is None else int(b0*SR)]
    if tempo != 1: i = np.arange(0, len(x) - 1, tempo); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    t = np.arange(len(x))/SR; d = len(x)/SR; return x*np.clip(np.minimum(t/ein, (d - t)/aus), 0, 1)[:, None]
spitz = lambda x, g=1.: x*(g/(np.abs(x).max() + 1e-9))
st2 = lambda f, x: np.stack([f(x[:, c]) for c in (0, 1)], 1)
def schlag(f=46, d=1.6, hart=.5): return spitz(klang('schlag_tief', 0, min(5.4, d*1.5*f/42), f/42, .003, d*.7), .72)
_so = [.0]
def stoff(d=.3): _so[0] = (_so[0] + .83) % 1.9; return spitz(klang('stoff', _so[0], _so[0] + d, 1, d*.4, d*.4), .75)
def atem(wer, a0, b0): return spitz(klang('atem_' + wer, a0, b0, 1, .3, .4), .8)

# ---- Stimmen
st = np.zeros((N, 2)); PAN = dict(tom=.10, seherin=-.10)
for n in ('tom', 'seherin'):
    x = sf.read(f'{B}/spur_{n}.wav')[0][:N]; x = np.pad(x, (0, N - len(x))); y = hall(x, .30, 4200, .08)
    st += np.stack([y*np.sqrt((1 - PAN[n])/2), y*np.sqrt((1 + PAN[n])/2)], 1)*1.414
huelle = glatt(np.sqrt(filt(st.mean(1)**2, None, 12).clip(0)), 60); duck = 1 - .72*np.clip(huelle/.06, 0, 1)
AUS = a('AUS', .55); UM = a('KLACK', .15); NEIN = w('S3', 9) - .34
# ---- Rummel draussen: Drehorgel-Walzer, Stimmengewirr, Riesenrad; bricht bei AUS ab
org = np.zeros((N, 2)); t0 = 0; k = 0
while t0 < AUS + 3: o = (0., 3.1, 1.4, 4.6, 2.2)[k % 5]; leg(t0, klang('rummelplatz', o, 24.6, 1, 1.5, 1.5), 1, 0, org); t0 += 24.6 - o - 1.5; k += 1
stop = AUS + .9; L = np.interp(T, [0, AUS, stop, D], [0, AUS, AUS + .42, AUS + .42]); I = L*SR   # Orgel leiert beim Stromausfall aus
org = np.stack([np.interp(I, np.arange(N), org[:, c]) for c in (0, 1)], 1)*kurve([[0, 1], [AUS + .5, 1], [stop, 0], [D, 0]])[:, None]
org *= .0085/np.sqrt((org[:int(AUS*SR)]**2).mean())
fern = kurve([[0, 1.1], [1.6, 1.1], [a('LEGT'), .8], [NEIN, .8], [NEIN + .1, .25], [a('T4'), .5], [a('T5'), .9], [UM - .1, .7], [UM, .45], [a('T8'), .9], [a('S10'), .6], [a('S12'), .4], [a('ZEIGT'), .45], [a('UHR'), .7], [a('AUS'), 1.6], [AUS, 1.9], [stop, 1.2], [D, 1.2]])
r = org*fern[:, None]
wi = np.zeros((N, 2)); leg(AUS + .2, klang('wind', 3, 22, 1, 1.5, .1), 1, 0, wi); r += wi*kurve([[0, 0], [AUS + .2, 0], [AUS + 1.8, .05], [KN, .05], [schwarz, .08], [schwarz + .02, 0], [schwarz + 1.5, .02], [ganz, .015], [ganz + .6, 0], [D, 0]])[:, None]
# ---- Geraeusche
def blatt(g=1., tempo=1.): x = spitz(klang('klappuhr', 0, None, tempo, .003, .05).mean(1)); m = int(np.argmax(np.abs(x))); y = np.zeros(int(1.4*SR)); i = int(.2*SR) - m; x = x[max(0, -i):]; i = max(0, i); y[i:i+len(x)] += x; return y*g
_gl = [0]
def glas(tempo=1.): _gl[0] += 1; return spitz(klang('weinglas_%d' % (1 + _gl[0] % 2), .33, 1.1, tempo, .005, .4))   # Kristallkugel klirrt
leg(w('T0', 7) - .05, spitz(klang('papier', 0, .7, 1, .01, .3)), .16, .2); leg(w('T0', 7) + .55, stoff(.25), .12, .2)
leg(w('S0', 6), stoff(.7), .13, .1); leg(a('LEGT', .1), stoff(.5), .10, -.2); leg(a('LEGT', .3), schlag(46, 1.6, .15), .09); leg(w('S1', 1), schlag(44, 1.4, .1), .07)
leg(w('S2', 5), schlag(42, 1.8, .2), .13)
ris = klang('spannung_steigt', 4.9 - (NEIN - w('S3', 5)), 4.9, 1, .4, .03); leg(NEIN - len(ris)/SR, spitz(ris), .20, 0, mus); leg(NEIN - .02, schlag(38, 2.4, .8), .60); leg(NEIN - .02, spitz(klang('schreck', 0, 1.6, .9, .003, .8)), .24, 0, mus); leg(NEIN, stoff(.4), .24, -.2); leg(NEIN + .15, glas(1.1), .05)
leg(w('S4', 1), spitz(klang('papier', 1.4, 2.35, 1, .05, .3)), .15, -.1); leg(w('S4', 1), stoff(.7), .10)
leg(a('S5', -.12), schlag(46, 1.2, .5), .14); leg(a('S5', -.1), stoff(.35), .2, -.2); leg(w('T6', 5), schlag(42, 1.8, .15), .10)
leg(UM - .2, hall(lang(blatt(), .5), .8, 5200, .35), .34, -.25); leg(UM, schlag(38, 2.0, .2), .14)
leg(w('S7', 1) - .05, schlag(36, 2.4, .3), .17)
leg(a('S9', -.2), schlag(42, 1.6, .1), .08); leg(w('S11', 1), schlag(42, 1.8, .15), .11)
leg(w('S12', 2) - .05, schlag(38, 2.0, .3), .16); leg(w('S12', 4) - .05, schlag(36, 2.4, .4), .19)
leg(a('ZEIGT', -.05), schlag(34, 2.6, .8), .60); leg(a('ZEIGT', -.05), spitz(klang('schreck', 0, 1.9, .72, .003, 1.4)), .26, 0, mus); leg(a('S13', .2), stoff(.5), .14, -.2)
leg(a('UHR'), schlag(36, 2.2, .2), .16)
for o, g, tp in ((0, 1, .5), (.42, .7, .56), (.70, .7, .47), (.97, .6, .6), (1.3, .5, .52)): leg(AUS + o - .2, hall(lang(filt(blatt(1., tp), 60, 2200), .8), 1.6, 1800, .6), .42*g, .3 - .4*o)   # Schalter fallen reihenweise
leg(AUS + .1, schlag(34, 3.0, .4), .55)
for k in range(9): leg(AUS + 1.2 + k*.33 + .1*R.random(), glas(1.25 + .3*R.random()), .02 + .006*k)   # Kristallkugel zittert
leg(a('HAND', .2), stoff(.6), .14); leg(a('HAND', .9), schlag(44, 1.4, .1), .10)
leg(a('HAND', 1.5), stoff(.4), .12, -.2)
leg(KN - .02, schlag(34, 3.0), 1.3); leg(KN - .12, spitz(klang('stahl_einsturz', .62, 2.3, 1.12, .01, .9)), .62, .2); leg(KN, spitz(klang('schreck', 0, None, 1, .003, .6)), .26, 0, mus); leg(KN + .1, glas(1.), .10)
kd = schwarz - KN; kp = spitz(klang('riesenrad_kippt', 10.55 - kd, 10.55, 1, .15, .04)); leg(KN, kp*np.interp(np.arange(len(kp))/SR, [0, 1.2, kd], [.9, 1.1, 1.3])[:, None], 1.25)
me = spitz(klang('menge_schreit', .7, .7 + schwarz - a('RAD', -.1), 1, .1, .05)); draussen = np.interp(np.arange(len(me))/SR + a('RAD', -.1), [a('RAD'), a('BLICK', -.05), a('BLICK'), a('NAH', -.05), a('NAH'), e('NAH'), e('NAH') + .05], [1, 1, .55, .55, 1.15, 1.15, .6]); leg(a('RAD', -.1), me*draussen[:, None], .46)
tb = a('KNALL', .2); db = schwarz - tb; x = klang('donner', 1.0, 1.0 + db*.7, .7, .3, .03); t = np.arange(len(x))/SR; leg(tb, spitz(st2(lambda y: filt(y, 28, 160), x)*((.15 + .85*(t/db)**1.6))[:, None]), .55)   # Boden bebt
ris = klang('spannung_steigt', .9, 4.9, .92, .3, .03); leg(schwarz - len(ris)/SR, spitz(ris), .34, 0, mus)
ei = spitz(klang('stahl_einsturz', .72, 8.5, 1, .004, 1.5)); leg(schwarz - .02, ei*np.interp(np.arange(len(ei))/SR, [0, .9, 2.2, 8], [1, .7, .30, .22])[:, None], 1.05)
# Stille danach: Staub rieselt, Kugel rollt aus, Uhr klappt weiter, Toms Lachen als fernes Echo
leg(a('STILL', .3), st2(lambda x: filt(x, 300, 2600), spitz(klang('stahl_einsturz', 5.2, 7.4, 1, .3, 1.6))), .07, -.3); leg(a('STILL', 2.15), glas(.9), .07, -.2)
leg(K18 - .2, hall(lang(blatt(1.2), .5), 1.2, 5200, .5), .75); leg(K18, schlag(36, 1.8, .1), .13)
q0 = a('T8', -.05); lach = sf.read(f'{B}/spur_tom.wav')[0][int(q0*SR):int((w('T8', 0) - .03)*SR)]; lach = lach*np.minimum(1, np.minimum(np.arange(len(lach))/600, np.arange(len(lach))[::-1]/600)); lach = np.concatenate([lach, lach*.7])
leg(K18 + .35, hall(lang(filt(lach, 300, 2600), 2.0), 2.4, 2600, 1.0), .55, .1)
leg(schwarz - .55, hall(lang(blatt(1.3), .2), .5, 5200, .3), .75); leg(schwarz, schlag(32, 3.2, .6), .78)
leg(ganz + .2, st2(lambda x: hall(lang(filt(x, 250, 2200), .5), 1.8, 2600, .6), klang('rummelplatz', 9, 12.2, .86, .5, 1.6)), .16)   # letzter Rest der Drehorgel
# ---- Herzschlag
def herz(v, b, s0, s1, g0, g1):
    t = v; k = 0
    while t < b - .2: q = (t - v)/(b - v); ab = s0 + (s1 - s0)*q; o = (0, 2.75, 5.5)[k % 3]; x = klang('herzschlag', o, o + min(.95, ab*1.02), 1, .008, .12); leg(t, spitz(x, .95), g0 + (g1 - g0)*q); t += ab; k += 1
herz(w('S3', 5), a('S4'), .9, .7, .10, .20); herz(w('T6', 5), a('T8', -.5), .95, .85, .08, .13); herz(a('S12'), a('UHR'), .92, .66, .08, .20); herz(a('S14', -.3), KN, .74, .60, .08, .24); herz(a('BLICK'), schwarz - .3, .42, .32, .40, .55)
for wer, t, a0, b0, g in (('mann', a('UHR', .1), 0, 2.6, .10), ('frau', a('AUS', .9), 0, 1.4, .07), ('frau', a('HAND', .3), 2.0, 3.7, .10), ('mann', a('BLICK', .05), 5.5, 6.4, .12), ('frau', a('BLICK', .8), 4.0, 4.9, .12)): leg(t, atem(wer, a0, b0), g, .15 if wer == 'mann' else -.15)
# ---- Musik: nur Stuecke des Nutzers, dazu eine Klavieraufnahme von ElevenLabs in anderer Tonhoehe
akt = 20*np.log10(np.sqrt((st[huelle > .02]**2).mean()))   # Pegel der Stimme, wenn gesprochen wird
STUECK = {k: next(os.path.join(ND, f) for f in sorted(os.listdir(ND)) if f.startswith(v)) for k, v in dict(doppel='Doppelg', unten='The_Sound_From', steigt='Suspense_Sound', jagd='Horror_Chase').items()}
bett = np.zeros((N, 2))
def stueck(a, b, name, ab, db, ein=2., aus=2., ziel=None):   # Musik von a bis b ab Sekunde ab, Lautheit geglaettet, db unter der Stimme
    d = b - a; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ab), '-t', str(d), '-i', STUECK[name], '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
    assert len(x) > (d - .1)*SR, (name, ab, d); x = st2(lambda y: filt(y, 40, 5500), x); h = 480; k = len(x)//h; q = (x[:k*h]**2).mean(1).reshape(k, h).mean(1); f = np.hanning(min(401, k//2*2 - 1)); f /= f.sum(); u = np.sqrt(np.convolve(np.pad(q, len(f)//2, mode='edge'), f, 'valid') + 1e-9)
    x *= np.interp(np.arange(len(x)), np.arange(k)*h, (u/np.median(u))**-.65)[:, None]; x *= 10**((akt - db + 3)/20)/np.sqrt((x**2).mean()); n1, n2 = int(ein*SR), int(aus*SR); x[:n1] *= np.linspace(0, 1, n1)[:, None]**1.5; x[-n2:] *= np.linspace(1, 0, n2)[:, None]; leg(a, x, 1, 0, bett if ziel is None else ziel)
for q in ((.2, a('S1'), 'doppel', 255, 20, 3, 2), (a('S2'), NEIN, 'steigt', 52, 19, 1.5, .04), (a('S4'), UM - .1, 'doppel', 568, 20, 2.5, .1), (a('S7'), a('T8', -.1), 'unten', 14, 19, 1.5, .4), (a('S8'), a('S9', -.2), 'doppel', 322, 20, 2, .5),
          (a('S10'), a('S12', -.2), 'unten', 62, 20, 2, .5), (a('S12'), a('ZEIGT'), 'steigt', 78, 18, 1.5, .05), (a('ZEIGT', .3), AUS, 'steigt', 108, 18, .6, .1), (a('S14', -.2), KN - .05, 'doppel', 572, 20, 1, .05)): stueck(*q)
stueck(KN, schwarz - .02, 'jagd', 24, 8, .05, .02, mus)   # der Schreckteil darf laut sein
def klavier(f, d=2.6): return klang('klavier_ton', 0, min(5.9, d*f/425.3), f/425.3, .002, .9)
def motiv(t, g, tempo=1.):
    for f, o in ((587, 0), (698, .5), (880, 1.0), (831, 1.5), (698, 2.25), (554, 2.75)): leg(t + o*tempo, st2(lambda x: hall(lang(x, .6), 1.6, 5200, .4), klavier(f)), g, .25, bett)
motiv(a('S1', -.2), .05); motiv(a('S8', -.3), .05); motiv(a('S13', -.2), .05, 1.1); leg(ganz + .5, st2(lambda x: hall(lang(x, 1.), 2.0, 4200, .5), klavier(277, 5)), .16, 0, bett)
grund = (bett + r)*(.6 + .4*duck[:, None]); laut = fx*(.62 + .38*duck[:, None]) + mus*duck[:, None]
q = lambda x: 20*np.log10(np.sqrt((x**2).mean()) + 1e-9); sb = lambda x: filt(filt(x.mean(1), 300), None, 4000)
def senke(x, ziel, tief):   # je Satz so weit absenken, dass die Stimme ziel dB darueber liegt
    s1, s2 = sb(st*.92), sb(x); g = np.ones(N)
    for k, z in Z.items():
        if not z.get('w'): continue
        i, j = int(z['a']*SR), int(z['b']*SR); f = min(q(s1[i:j]) - q(s2[i:j]), q(st[i:j]) - q(x[i:j])) - ziel
        if f < 0: h = 10**(max(f, -(4 if k == 'S3' and tief < 12 else tief))/20); g = np.minimum(g, np.interp(T, [z['a'] - .3, z['a'] - .02, z['b'], z['b'] + .5], [1, h, h, 1]))
    x *= g[:, None]
senke(grund, 21, 16); senke(laut, 16, 9); bg = grund + laut; bg[:int(1.5*SR)] *= np.linspace(0, 1, int(1.5*SR))[:, None]
m = st*.92 + bg; m = np.stack([filt(m[:, c], 28) for c in (0, 1)], 1); m[-int(.3*SR):] *= np.linspace(1, 0, int(.3*SR))[:, None]
m = np.tanh(m*1.5)/1.5; assert np.isfinite(m).all(); sf.write(B + '/roh.wav', m/max(1, np.abs(m).max()), SR, subtype='FLOAT'); s1, s2 = sb(st*.92), sb(bg)
print('Stimme %.1f dB, Musik+Raum %.1f, Effekte %.1f, Spitze %.2f' % (q(st), q(grund), q(laut), np.abs(m).max()))
print('Abstand Stimme dB:', ' '.join(f"{k}:{q(s1[int(z['a']*SR):int(z['b']*SR)]) - q(s2[int(z['a']*SR):int(z['b']*SR)]):.0f}" for k, z in Z.items() if z.get('w')))
if os.environ.get('SPUREN'): sf.write(B + '/grund.wav', grund, SR); sf.write(B + '/stimme.wav', st*.92, SR)
