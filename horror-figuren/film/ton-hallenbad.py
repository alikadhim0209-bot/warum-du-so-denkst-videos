"""Ton fuer "Licht aus im Hallenbad. Unten am Grund sitzt jemand." Liste nach was-waehlst-du/buecher/hallenbad-ton.md, alle Zeiten haengen an Einstellung und Wort.
python3 film/ton-hallenbad.py <build> <ordner mit stimmen> <zentrale/sounds> <klaenge>   ->  <build>/mix.wav und <build>/schreck.txt (Zeiten fuer schreckton.py pruefe)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kurzton as kt
from kurzton import Ton, SR, filt, raum, rand, lautest
B, ST, S1, S2 = sys.argv[1:5]; T = Ton(B, ST, [S1, S2], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../was-waehlst-du/buecher/hallenbad-zeiten.json')); t, a, SZ = T.t, T.a, T.SZ
u = lambda k, wort=None, ende=False: a(k, wort, ende) - t(next(z['sz'] for q, z in T.P['zeilen'].items() if q == k))   # Wortzeit ab Beginn der Einstellung
kt.KLANG['halle'] = lambda x: raum(filt(x, 85), 1.1, .035, 3200)                                           # er, nah am Ohr, dahinter die leere Halle
kt.KLANG['band'] = lambda x: raum(np.tanh(filt(x, 380, 3300)*2.2)/2.2, 1.5, .09, 2600)                     # alter Hallenlautsprecher
def neu(name, x): T.c[(name, None, 0, None, None, None, 1.)] = x; return name                              # eigener Klang aus vorhandenen
def halle(name, n, hall=1.8, g=.16, hell=3000, **o): return neu(name, raum(T.klang(n, **o), hall, g, hell))
# ---- Ersatzklaenge (nichts neu aufgenommen)
ding = T.klang('aufzug_ding_1', von=.35)                                                                    # Glaston = Aufzugglocke ohne Anschlag, gut drei Mal langsamer
def glas(e, s0, s1, laut, h0=.27, h1=.31, pan=0., ab=.07):                                                  # schwillt mit dem Ring an und reisst ab, wenn er das Wesen erreicht
    n = int((s1 - s0)*SR); q = np.arange(n)/SR; x = np.interp(np.cumsum(np.linspace(h0, h1, n)) + .2*SR, np.arange(len(ding)), ding); hu = np.sqrt(np.convolve(x**2, np.ones(4801)/4801, 'same')) + 1e-5
    x = filt(x/hu, 420, 3200)*(1 + .16*np.sin(2*np.pi*6.3*q))*(.12 + .88*(q/q[-1])**1.6)*np.clip(q/.15, 0, 1)*np.clip((q[-1] - q)/ab, 0, 1); x = raum(x, 1.2, .05, 3200); T.leg(T.fx, t(e, s0), x*10**((laut - lautest(x))/20), pan)
neu('glasping', rand(raum(filt(np.interp(np.arange(int(.5*SR))*.30 + .2*SR, np.arange(len(ding)), ding), 420, 3000)*np.exp(-np.arange(int(.5*SR))/SR*9), .8, .1, 3000), .004, .2))
halle('gong_hoch', 'turm_uhrschlag', 2.2, .22, 2600, d=2.2, lo=230, hi=3000, tempo=1.5); halle('gong_tief', 'turm_uhrschlag', 2.4, .22, 2600, d=2.4, lo=200, hi=3000, tempo=1.2)
halle('tropf', 'wassertropfen_1', 1.9, .16, 2600, nr=.12, d=.28); halle('tropf2', 'wassertropfen_2', 1.9, .16, 2600, nr=.36, d=.28); halle('tropf_nah', 'alltag-wassertropfen', 1.6, .10, 3000, nr=0, d=.3)
halle('reihe', 'alltag-hebelschalter', 1.5, .20, 2400, tempo=.72); halle('reihe2', 'turm_schalter', 1.5, .20, 2400, nr=.18, d=.5, tempo=.8)
for i in (1, 2, 3): neu(f'fliese{i}', raum(T.klang(f'alltag-wuerfel_setzen_{i}', hi=1500, tempo=.72), .5, .10, 900))
neu('scheibe', T.klang('alltag-wuerfel_setzen_1', lo=500, tempo=1.9)); neu('scheibe2', T.klang('alltag-wuerfel_setzen_2', lo=500, tempo=2.1))
zl = [0]
def zug(e, s, d, laut, pan=0.):                                                                             # ein Zug ueber die Fliesen: Hand setzt auf, Koerper schleift nach
    zl[0] += 1; T.setz(f'fliese{zl[0] % 3 + 1}', e, s, laut, pan=pan); T.setz('alltag-stein_knirscht', e, s + .05, laut - 5, pan=pan, von=(.55, 1.1, 1.7)[zl[0] % 3], d=max(.3, d), hi=1100, mitte=False, weg=max(.3, d))
# ---- Stimmen
for k, l, kl in [('du0', -17, 'halle'), ('du1', -17, 'halle'), ('du2', -17.5, 'halle'), ('du3', -18, 'halle'), ('ansage0', -17.5, 'band'), ('du4', -17, 'halle'), ('du5', -17.5, 'halle'), ('du6', -17, 'halle'), ('du7', -17.5, 'halle'), ('du8', -18, 'halle'), ('du9', -18, 'halle'), ('du10', -17.5, 'halle'), ('du11', -17.5, 'halle'), ('du12', -19, 'halle'), ('ansage1', -17, 'band'), ('du13', -16.5, 'halle')]: T.stimme(k, l, kl)
# ---- Raum: leere Halle fast still, Baustrahler summt nur, wo er nah ist. Unter Wasser dumpf
for e0, e1, l in [(2, 5, -47), (7, 12, -47), (14, 16, -48)]: T.teppich('klassentreffen_keller_raumton', t(e0), SZ[e1][1], l, auf=.3, ab=.3, lo=60, hi=900)
for e, l in [(4, -47), (7, -45), (9, -47), (15, -48)]: T.teppich('raum-trafo_brummen', t(e), SZ[e][1], l, auf=.2, ab=.2)
c17 = (SZ[17][1] - t(17))*.54
for t0, t1, l in [(t(6), SZ[6][1], -37), (t(13), SZ[13][1], -37), (t(17) + c17, SZ[17][1], -42)]: T.teppich('raum-magen_raum', t0, t1, l, auf=.08, ab=.08, hi=420)
# ---- Spannung: tiefer Ton in Boegen, dichter zu den Schrecken hin, reisst vorher ab
T.teppich('spannung_teppich_1', t(6), t(10, 1.7), -45, auf=1.5, ab=.1, von=2, hoch=7); T.teppich('spannung_teppich_1', t(11), t(14, .05), -44, auf=1., ab=.1, von=9, hoch=5)
T.teppich('drone_dunkel', t(15, .3), t(17, .1), -43, auf=1.5, ab=.15, von=3, hoch=7); T.teppich('geigen_steigen_2', t(16, 3.4), t(17, .1), -45, auf=1., ab=.1, von=5, hoch=8)
# ---- Herz ab E4, Schlag fuer Schlag; in den Sprechpausen vorn, unter Saetzen leise
def schlag(x, laut, hi=None): T.setz('herzschlag_handy', 1, x - t(1), laut, nr=2.05, d=.5, hi=hi)
def herz(t0, t1, a0, a1, laut, unten=-43):
    x = t0
    while x < t1 - .2: nah = min([max(p - x - .3, x - q, 0) for p, q, _ in T.sz]); schlag(x, unten + (laut - unten)*min(1, nah/.3)); x += a0 + (a1 - a0)*(x - t0)/(t1 - t0)
herz(t(4, 1.9), t(5), .95, .88, -29); herz(t(8), t(10), .80, .66, -27); herz(t(10, 3.0), t(12), .50, .56, -26); herz(t(12), t(13), .60, .62, -28); herz(t(14, 1.3), t(16), .62, .74, -28); herz(t(16), t(17), .74, .66, -27)
x = 1.0
while x < SZ[17][1] - t(17) - .1:                                                                           # E17: genau auf den Ringen im Bild (P0 = .62 in film-hallenbad.js)
    schlag(t(17, x), -21 if x < c17 else -20, None if x < c17 else 900); x < c17 and T.setz('glasping', 17, x + .03, -33); x += .62
herz(t(18, .25), t(18, 7.8), .72, 1.15, -26, -42)
# ---- E1: 1. Schreck, drei Lichtreihen, Schlag auf Schlag, vor dem ersten Wort
T.schreck(1, .10, [('schlag_tief', None, 0, 1.), 'reihe', 'reihe2', ('stahltuer_1', None, 0, .5)], .70, weg=.30, laut=[.5, 1.3, 1.1, .9]); T.schreck(1, .34, [('schlag_tief', None, 0, 1.), 'reihe2', 'reihe', ('stahltuer_2', None, 0, .5)], .62, weg=.30, laut=[.5, 1.3, 1.1, .8]); T.schreck(1, .58, [('schlag_tief', None, 0, 1.), 'reihe', 'reihe2', ('stahltuer_1', None, 0, .5)], .74, weg=.24, laut=[.5, 1.3, 1.2, 1.])
# ---- E2, E3: die Regel
T.setz('effekt-fluessig_schwappt', 2, .55, -27, nr=.72, d=.5); T.setz('effekt-fluessig_schwappt', 2, u('du1', ende=True) + .10, -33, nr=1.45, d=.6)
da3 = .25 + np.hypot(.6, 6.65)/3.2; T.setz('effekt-fluessig_schwappt', 3, .22, -24, nr=.72, d=.6); glas(3, .28, da3, -23); T.setz('fliese2', 3, da3 + .08, -30)
for i in (0, 1): zug(3, da3 + .80 + .64*i + .18, .42, -21 + 1.5*i, pan=.05)
T.setz('tropf', 4, .55, -29, pan=.3); T.setz('tropf2', 4, u('du2', ende=True) + .35, -33, pan=-.3); T.setz('scheibe', 4, 1.80, -33, pan=.1)
# ---- E5, E6: ein Tropfen reicht
da5 = 1.0 + np.hypot(.67, 4.0)/3.2; T.setz('tropf_nah', 5, 1.02, -19); glas(5, 1.18, da5, -27, .30, .33); T.setz('fliese1', 5, da5 + .48, -20); T.setz('glasping', 5, da5 + .48, -33)
T.setz('alltag-stein_knirscht', 6, .25, -29, mitte=False, von=.4, d=1.1, weg=1.1, hi=800); T.setz('fliese3', 6, 1.25, -33)
# ---- E7 bis E9: Gong, Tafel, Leiter
T.setz('gong_hoch', 7, .04, -19, weg=1.5); T.setz('gong_tief', 7, .50, -18.5, weg=1.15); T.setz('turm_schalter', 7, .45, -27, nr=.18, d=.4, pan=.1); T.setz('scheibe', 7, .68, -31, pan=-.2)
n0 = T.P['null']; i = 60
while i > 0:                                                                                                # Tafel tickt genau, wenn die Ziffer springt, bis es in E17 ganz still wird
    x = n0 - i + .02; i -= 1
    if x < SZ[7][1] or x > t(17) or any(t(q) <= x < SZ[q][1] for q in (10, 13, 14)): continue
    nah = min([max(p - x - .15, x - q, 0) for p, q, _ in T.sz]); T.setz('turm_ticken', 1, x - t(1), -41 + 8*min(1, nah/.2), nr=.97, d=.25, pan=.15)
T.setz('atem_mann', 8, u('du4', ende=True) + .05, -30, mitte=False, von=.2, d=.5, weg=.45)
T.setz('alltag-leiter_klappert', 9, .35, -26, pan=-.1); T.setz('alltag-metall_wischen', 9, 1.10, -30, pan=-.1); T.setz('scheibe2', 9, 1.9, -36)
# ---- E10: 2. Schreck. Zug, Glaston, Stille, dann schiesst sie vor
da10 = .45 + np.hypot(.57, 4.0)/3.2; S10 = da10 + .64; T.setz('effekt-fluessig_schwappt', 10, .35, -21, nr=.72, d=.7); glas(10, .48, da10, -22, .28, .36)
T.schreck(10, S10, [('schlag_tief', None, 0, 1.6), ('sog_schnitt_1', None, 1.55, .9), ('geigen_reissen_1', None, .08, .8), ('effekt-kruste_bricht_1', None, 0, .9), 'fliese1'], .76, weg=.85, laut=[.5, 1., 1.3, 1.2, 1.])
for j, s in enumerate((.09, .17, .25, .33, .42)): T.setz(f'fliese{j % 3 + 1}', 10, S10 + s, -19 - j)
# ---- E11, E12: Scheiben klappern immer schneller, reissen beim Loslassen ab. Dann gleitet das Brett
los = u('du7', ende=True) + .15; x = .2; j = 0                                                             # los = Ende der Aufnahme + 0,1 s wie im Film
while x < los:
    ged = any(p - .08 < t(11, x) < q + .04 for p, q, _ in T.sz); T.setz(('scheibe', 'scheibe2')[j % 2], 11, x, (-41 if ged else -27) + (j % 3)*.8, pan=.25*(-1)**j); j += 1; x += .30 - .20*min(1, x/los)
T.setz('alltag-stein_knirscht', 11, .75, -33, mitte=False, von=.5, d=.6, weg=.6, hi=700, pan=-.2)
st = u('du8') + .55; T.setz('raum-bugwelle_ruhig', 12, st + .15, -33, mitte=False, von=.8, d=2.0, weg=1.9, lo=250, pan=.2); T.setz('tropf2', 12, 2.95, -33, pan=-.3)
# ---- E13, E14: unter ihm durch, dann die Finger am Brett (3. Schreck)
for i in range(4): zug(13, .25 + .85*i + .28, .50, -20 + (1.5 if i in (1, 2) else 0), pan=-.45 + .3*i)
S14 = .60; T.schreck(14, S14, [('schlag_tief', None, 0, .9), ('biss_knacken_1', None, .45, .5), 'fliese3', ('geigen_reissen_2', None, 0, .5), ('alltag-hand_nasses_blech', None, 1.05, .3), ('glas_zerbricht_2', None, 0, .5)], .84, weg=.55, laut=[.4, 1.4, 1.1, 1.3, 1.1, .8], druck=5.); T.setz('fliese2', 14, S14 + .34, -20); T.setz('fliese1', 14, S14 + .52, -25)
# ---- E15 bis E18
T.setz('tropf', 15, u('du10', ende=True) + .55, -33, pan=.3); T.setz('atem_mann', 16, .5, -33, mitte=False, von=.2, d=.8, weg=.7)
c1 = T.P['zeilen']['du12']['b'] - t(18) + .55; hk = c1 + .95; um = hk + 1.
glas(18, c1 + .15, c1 + .80, -34, .24, .25); T.setz('tropf', 18, hk + .35, -30, pan=.2); T.setz('tropf2', 18, hk + .80, -33, pan=.2); T.setz('alltag-hand_nasses_blech', 18, um + .62, -29, nr=1.05, d=.3, hi=1800, pan=.15)
for i in range(2): T.setz('raum-bugwelle_ruhig', 18, um + .9 + 2.0*i, -33 - i, mitte=False, von=2.0 + 2*i, d=1.7, weg=1.6, lo=200, hi=2200, pan=.15)
# ---- E19, E20: 4. Schreck, Gong und Maschine. Dann rumpelt es, ein Ton steigt ueber die Wahl
T.schreck(19, .03, [('schreck_schlag_2', None, 0, 2.), 'gong_tief', ('effekt-einschlag', None, 0, 1.5), ('wasser_schiesst_1', None, .4, 1.), ('geigen_reissen_2', None, 0, .9), ('glas_zerbricht_1', None, 0, .8)], .80, weg=1.25, laut=[.6, 1.2, .9, 1.1, 1.2, .8])
T.setz('mensch-erschrecken_mann', 19, .30, -19); T.setz('sog_schnitt_2', 19, .68, -21, mitte=False, von=3.0, d=.85, weg=.80)
T.teppich('effekt-dunkles_grollen', t(19, .5), SZ[20][1], -41, auf=.6, ab=.03, hoch=4, hi=1200); T.teppich('effekt-muellpresse', t(19, 1.2), SZ[20][1], -44, auf=.5, ab=.03, von=.1, bis=2.3, hi=900)
T.teppich('geigen_steigen_1', t(20), SZ[20][1], -44, auf=1., ab=.02, von=5, hoch=11); T.teppich('spannung_steigt', SZ[20][1] - 4.2, SZ[20][1], -44, auf=1., ab=.02, bis=5.0, hoch=12); herz(t(19, 1.0), SZ[20][1], .52, .40, -25, -41)
# ---- E21, E22: alles reisst ab, nur Wasser laeuft ab. Dann steht die Welle auf: 5. und staerkster Schreck
T.teppich('raum-bugwelle_ruhig', t(21, .05), t(22, .2), -39, auf=.3, ab=.2, von=3, lo=150, hi=1800); S22 = 1.10
T.teppich('brandung_1', t(22), t(22, S22 - .02), -35, auf=.25, ab=.05, von=1.0, hoch=14)
T.schreck(22, S22, [('schreck_schlag_1', None, 0, 3.), ('schrei_verzerrt_1', None, 0, 2.2), ('geigen_reissen_1', None, 0, 2.3), ('turm_welle', None, .6, 2.), ('glas_zerbricht_1', None, 0, 1.2), ('viele_muender_schrei_1', None, 0, 2.)], 1., weg=4.2, laut=[.35, 1.4, 1.3, .6, .9, 1.], druck=6.)
T.teppich('wasser_schiesst_1', t(22, S22 + .5), SZ[22][1], -17, auf=.3, ab=.03, von=.5, hoch=6)
# ---- Stille vor jedem Schreck
for e, s, d in [(10, S10, .55), (14, S14, .75), (19, .03, .7)]: T.stille(t(e, s) - .01, d, .12)
T.stille(t(21, .9), .85, .03)
T.teppich('klassentreffen_keller_raumton', 0, T.P['dauer'], -55, auf=.1, ab=.05, lo=60, hi=1500)            # still, aber nie ganz tot
Z = [t(10, S10), t(14, S14), t(19, .03), t(22, S22)]; open(B + '/schreck.txt', 'w').write(' '.join('%.3f' % z for z in Z)); T.fertig(B + '/mix.wav')
