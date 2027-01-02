"""Ton fuer "Ferienwohnung, 2:10 Uhr: Jemand schliesst dich ein." Liste nach was-waehlst-du/buecher/ferienwohnung-ton.md, alle Zeiten haengen an Einstellung und Wort.
python3 film/ton-ferienwohnung.py <build> <ordner mit vorbereiteten stimmen> <zentrale/sounds> <klaenge>   ->  <build>/mix.wav und <build>/schreck.txt (Zeiten fuer schreckton.py pruefe)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kurzton as kt
from kurzton import Ton, raum, filt
B, ST, S1, S2 = sys.argv[1:5]; T = Ton(B, ST, [S1, S2], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../was-waehlst-du/buecher/ferienwohnung-zeiten.json')); t, a = T.t, T.a
D = lambda e: T.SZ[e][1] - T.SZ[e][0]; ende = lambda e: T.SZ[e][1]
W = lambda e, k, i=0: T.P['zeilen'][k]['w'][i]['a'] - t(e); WE = lambda e, k, i=-1: T.P['zeilen'][k]['w'][i]['b'] - t(e)   # Anfang / Ende des i-ten Wortes, gezaehlt ab Einstellung e
# ---- Stimmen. HANDY: kleiner Lautsprecher im Zimmer. NOTRUF: Telefon am Ohr
kt.KLANG['geraet'] = lambda x: raum(filt(x, 300, 6200), .22, .06, 3800); kt.KLANG['telefon'] = lambda x: filt(filt(x, 380, 3300), 300, 3600)
for k, l, kl, p in [('du0', -17, 'innen', -.05), ('du1', -17.5, 'innen', -.05), ('du2', -16.5, 'innen', 0), ('handy0', -18, 'geraet', .05), ('du3', -17.5, 'innen', 0), ('du4', -18, 'innen', 0), ('du5', -17.5, 'innen', 0), ('notruf0', -18, 'telefon', .1), ('du6', -17, 'innen', 0), ('du7', -17.5, 'innen', 0), ('handy1', -18, 'geraet', 0), ('du8', -18, 'nah', 0), ('handy2', -18, 'geraet', 0), ('du9', -17.5, 'innen', 0), ('du10', -17, 'innen', 0), ('du11', -17.5, 'innen', .1), ('du12', -17.5, 'innen', 0), ('du13', -16.5, 'innen', 0), ('du14', -17, 'nah', 0), ('du15', -18, 'nah', 0)]: T.stimme(k, l, kl, p)
def frei(x, d=.12): return min([1] + [max(p - x - d, x - q, 0)/.25 for p, q, _ in T.sz])   # 0 = mitten im Satz, 1 = frei
def unter(n, e, s, laut, tief=-40, rand=.12, **o): f = frei(t(e, s), rand); T.setz(n, e, s, tief + (laut - tief)*f if laut > tief else laut, **o)   # unter einem Satz von selbst leise
# ---- Meer: nur wenn man es sieht oder die Tuer offen ist. Nie ein Teppich unter dem ganzen Film
M = lambda e0, s0, e1, s1, l, **o: T.teppich('brandung_1', t(e0, s0), t(e1, s1), l, **{**dict(von=4., bis=22., lo=90, hi=3800), **o})
M(4, 0, 5, .1, -37, auf=.4, ab=.5, hi=1800); u6 = np.clip(W(6, 'du6', 1) - .08, 1.0, 1.9); M(6, u6 + .2, 9, .0, -33, auf=.9, ab=.12, von=8); M(9, .95, 11, .3, -42, auf=.5, ab=.6); M(10, 0, 11, 0, -35, auf=.15, ab=.2, von=14)
M(11, WE(11, 'handy2') + .1, 12, .0, -41, auf=.3, ab=.3, hi=900); M(14, 0, 15, W(15, 'du12') - .05, -36, auf=.2, ab=.3, von=10); M(17, W(17, 'du14', 4) - .1, 17, W(17, 'du14', 12), -40, auf=.2, ab=.3, von=8); M(18, 0, 19, .0, -46, auf=.2, ab=.1, hi=700); M(21, .05, 21, D(21), -38, auf=.4, ab=.1, von=12)
# ---- Dunkler Ton: leise unter allem, reisst vor jedem Schreck ab
T.teppich('drone_dunkel', t(1, .5), t(4), -41, auf=1.0, ab=.6, von=4); T.teppich('spannung_teppich_1', t(5), t(6, .4), -42, auf=.8, ab=.6, von=2); T.teppich('drone_dunkel', t(7, .9), t(8, 1.9), -36, auf=.6, ab=.3, von=8, hoch=4)
T.teppich('drone_dunkel', t(9, 1.0), t(10, D(10)), -40, auf=.6, ab=.05, von=12); T.teppich('spannung_teppich_2', t(12), t(15, D(15) - .5), -38, auf=1.2, ab=.1, von=3, hoch=6); T.teppich('drone_dunkel', t(16, 1.3), ende(17) - .05, -38, auf=.6, ab=.05, von=5, hoch=4)
# ---- Herz ab E12, Schlag fuer Schlag: in Sprechpausen vorn, unter Saetzen leise
def herz(t0, t1, a0, a1, laut):
    x = t0
    while x < t1 - .2:
        ab = a0 + (a1 - a0)*(x - t0)/(t1 - t0); T.setz('herzschlag_handy', 1, x - t(1), -42 + (laut + 42)*frei(x), nr=2.05, d=round(min(.55, ab), 2)); x += ab
herz(t(12, .35), t(13), .92, .88, -30); herz(t(13, .2), t(14), .88, .78, -28); herz(t(14, .8), t(15), .74, .70, -28); herz(t(15, .2), ende(15) - .55, .72, .56, -26); herz(t(16, 1.0), ende(16), .54, .50, -26); herz(t(17), ende(17) - .05, .54, .38, -25); herz(t(20, .62), t(22), .46, .62, -27); herz(t(22), ende(22) - .05, .44, .38, -24)
# ---- E1: mitten im Drehen. E2: Klinke, dann gehen draussen Schritte weg
T.setz('schluessel_dreht', 1, .0, -19, mitte=False, von=2.02, weg=.62, pan=.3); T.setz('riegel_1', 1, .52, -19, pan=.3); T.setz('alltag-schloss_klick', 1, .60, -25, pan=.3)
for s, l in [(.20, -24), (.77, -25), (1.34, -30)]: unter('klinke_1', 2, s, l, -33, .05, pan=.2); unter('alltag-ruetteln', 2, s + .08, l - 4, -38, .05, weg=.3, pan=.2)
d2, e2 = W(2, 'du2'), WE(2, 'du2')
for i, s in enumerate((d2 - .30, d2 + .95, e2 + .08, e2 + .30)): unter('alltag-holz_klopf', 2, s, -27 if i > 1 else -30, -38, .03, pan=.35)
for i, s in enumerate((1.05, 1.62, 2.2, 2.75, 3.3)): unter(f'schritt_stein_{1 + i % 4}', 2, s, -33 - 1.5*i, -44, .05, d=.3, hi=900, pan=.5)
# ---- E3, E4, E5
T.setz('alltag-nachricht_ton', 3, .03, -25, weg=.5); T.setz('alltag-stoff_jacke', 3, W(3, 'du3') - .1, -36)
T.setz('alltag-stoff_jacke_2', 4, .05, -31); T.setz('alltag-atem', 4, .75, -33, mitte=False); [T.setz('alltag-gluehbirnen_klirren', 4, s, l, tempo=1.25, pan=-.2, lo=900) for s, l in ((.6, -37), (1.25, -35))]
for s in (.05, .42): T.setz('alltag-schritte_teppich', 4, s, -33, d=.3)
T.setz('110-freizeichen', 5, .0, -33, mitte=False, weg=.16, lo=400, hi=3000, pan=.2); unter('klassentreffen_fenster_auf', 5, .30, -28, -38, .03, mitte=False, von=.8, weg=.75, pan=-.4); unter('alltag-holz_klopf', 5, .92, -25, -35, .0, tempo=.7, pan=-.4); unter('alltag-stoff_jacke', 5, WE(5, 'notruf0') - .55, -32, -41)
# ---- E6: ein Koffer auf Teppich (Ersatz: einzelnes Rollen), nackte Fuesse, dann die schwere Glastuer
T.setz('alltag-rad_rollt_allein', 6, .0, -33, mitte=False, von=1.0, weg=u6 - .05, lo=90, hi=2200, pan=.1)
for i in range(3): unter('alltag-barfuss_fliesen', 6, .12 + .42*i, -32, -40, .03, nr=.33, d=.2, hi=900)
T.setz('alltag-waggontuer_schiebt', 6, u6 + .12, -34, mitte=False, tempo=1.35, weg=.95, pan=-.2, lo=250); T.setz('alltag-ablegen_weich', 6, u6 + 1.02, -32, pan=-.2)
# ---- E7: nackter Fuss. E8: Flasche (Ersatz: Zitrone faellt, kullert), wird schneller, schlaegt an die Schiene
T.setz('alltag-barfuss_fliesen', 7, .40, -23, nr=.0, d=.25, lo=70); T.setz('alltag-hand_nasses_blech', 7, .44, -33, hi=3000); T.setz('alltag-barfuss_fliesen', 7, .74, -28, nr=.33, d=.2)
T.setz('alltag-zitrone_stufe', 8, .48, -22, hi=3500); T.setz('effekt-plopp', 8, .49, -27, tempo=.55); T.setz('alltag-flaeschchen', 8, .50, -27, hi=4500)
for i, (s, l) in enumerate([(.56, -30), (.70, -29), (.83, -28), (.94, -27), (1.04, -26), (1.13, -25), (1.21, -24)]): T.setz('alltag-zitrone_rollt', 8, s, l, nr=.28, d=.17, tempo=1 + .09*i, lo=90, hi=2600, pan=-.1)
T.setz('alltag-messbrett_klack', 8, 1.31, -20, tempo=.9); T.setz('alltag-flaeschchen', 8, 1.32, -24); T.setz('alltag-stoff_jacke_3', 8, .75, -33); T.setz('mensch-hauch', 8, 1.95, -37)
# ---- E9: 1. grosser Schreck, das Autolicht
T.schreck(9, .10, [('schlag_tief', None, 0, 2.2), ('schreck_schlag_1', None, 0, 1.3), ('stahltuer_1', None, 0, 1.2), ('alltag-hebelschalter', None, 0, .5), ('geigen_reissen_1', None, .2, .7)], .86, weg=.80, laut=[.25, 1.2, 1.4, 1.5, 1.7], druck=5.); T.setz('mensch-einatmen_schreck_frau', 9, .30, -24); T.setz('raum-trafo_brummen', 9, .25, -40, mitte=False, weg=.7)
T.setz('alltag-nachricht_ton', 9, W(9, 'handy1') - .17, -25, weg=.4)
# ---- E10: Zaehler, Stoff im Wind. E11: alles weg
for i in (0, 1): T.setz('alltag-stoppuhr_klick', 10, WE(10, 'du8', i) + .10, -23, d=.5, pan=.1); T.setz('alltag-muenze', 10, WE(10, 'du8', i) + .11, -41, hi=6000)
T.setz('alltag-waesche_flattert', 10, W(10, 'du8', 1) - .55, -34, mitte=False, weg=.5, tempo=.7, hi=2600); T.setz('alltag-korb_knarzen', 10, D(10) - .8, -36, mitte=False, weg=.7); T.teppich('wind', t(10), ende(10), -42, auf=.3, ab=.2, von=4, lo=200, hi=1400)
T.setz('alltag-nachricht_ton', 11, .05, -25, weg=.4); T.setz('atem_frau', 11, WE(11, 'handy2') + .55, -33, mitte=False, von=.15, weg=1.1)
# ---- E12, E13: Wischen, Tippen, GELESEN
T.setz('effekt-wisch_schnell', 12, .18, -31, lo=250, hi=5000); T.setz('alltag-papier_schieben', 12, .10, -36, mitte=False, weg=.3)
for i, s in enumerate((.18, .34, .50, .66, .82)): T.setz('alltag-tippen_handy', 13, s, -26 - i % 2, nr=[.0, .32][i % 2], d=.12, lo=150)
T.setz('effekt-plopp_2', 13, 1.22, -29, tempo=.8); T.setz('atem_frau', 13, WE(13, 'du9') + .05, -36, mitte=False, von=3.3, weg=.45)
# ---- E14: Glas auf Stein, dann Rucken
x2 = W(14, 'du10') - .12; T.setz('alltag-waggontuer_schiebt', 14, .0, -27, mitte=False, tempo=1.3, weg=.55, pan=-.2, lo=200); T.setz('alltag-ziegel_faellt', 14, .55, -19, pan=-.1); T.setz('effekt-thud', 14, .55, -22); T.setz('alltag-geschirr_bebt', 14, .58, -28, weg=.5)
for i in range(3): unter('alltag-ruetteln', 14, x2 + .12 + .70*i, -24, -36, .03, weg=.4, pan=-.2); unter('alltag-stein_knirscht', 14, x2 + .15 + .70*i, -26, -38, .03, nr=1.25, d=.4)
# ---- E15: Koffer steht, Kofferraum zu, Schritte im Sand werden schneller
T.setz('alltag-eimer_abstellen', 15, .72, -25, hi=2500, pan=-.2); T.setz('taxi_autotuer_zu', 15, 1.22, -23, pan=-.1); g0 = min(2.70, W(15, 'du12') - .04 - 1.15); s = g0 + .15; i = 0
while s < D(15) - .55: unter('schritt_kies_1', 15, s, -27 - 1.0*i, -38, .03, nr=.10, d=.25, tempo=[1., .9][i % 2], hi=4500, pan=-.3 - .06*min(i, 8)); s += max(.25, .48 - .035*i); i += 1
# ---- E16: 2. grosser Schreck, das Bett rutscht
T.schreck(16, .12, [('schlag_tief', None, 0, 2.2), ('klassentreffen_schrank_schrammt', None, 1.0, 1.1), ('effekt-steinboden_bricht', None, .5, 1.2), ('stahltuer_2', None, 0, 1.0), ('geigen_reissen_2', None, .2, .8), ('schrei_verzerrt_2', None, 0, .6)], .90, weg=1.05, laut=[.3, 1.6, 1.2, 1.1, 1.3, 1.1], druck=5.)
T.setz('klassentreffen_schrank_schrammt', 16, .12, -19, mitte=False, von=1.0, weg=.75); T.setz('alltag-stein_knirscht', 16, .12, -21, mitte=False, von=.5, weg=1.3); T.setz('alltag-vase_bricht', 16, .76, -20, hi=4500); T.setz('alltag-stift_kullert', 16, .95, -27, tempo=.55); T.setz('mensch-einatmen_schreck_frau', 16, .45, -22); unter('110-holz_biegt', 16, 1.6, -29, -39, .05, mitte=False, weg=1.5); unter('alltag-hand_nasses_blech', 16, 1.28, -28, -36, .0, hi=1500, pan=.2)
# ---- E17: die Wahl. Geigen steigen, Schritte ums Haus, nach "Da kommt er." die Fliesen vor den Zehen
T.teppich('geigen_steigen_2', t(17), ende(17) - .03, -40, auf=.4, ab=.03, von=max(0, 11.0 - D(17)), bis=D(17) + 1, lo=150, hoch=5); T.teppich('spannung_steigt', ende(17) - 3.9, ende(17) - .03, -43, auf=.5, ab=.03, bis=3.9, hoch=5)
s = W(17, 'du14', 12); i = 0
while s < W(17, 'du14', 22) - .1: unter('schritt_kies_1', 17, s, -27, -38, .03, nr=.10, d=.25, tempo=[1., .9][i % 2], hi=1800, pan=.5); s += .31; i += 1
z = WE(17, 'du14', 21)
for i in range(4): T.setz(f'alltag-wuerfel_setzen_{1 + i % 3}', 17, z + .14 + .15*i, -23 + i, d=.25, pan=-.2 + .1*i)
T.setz('alltag-stein_knirscht', 17, z + .10, -28, mitte=False, von=1.1, weg=.65)
# ---- E18: alles weg, nur kleine Rollen auf Fliesen (Ersatz: Rad rollt allein), Klack an jeder Fuge
T.setz('alltag-rad_rollt_allein', 18, .0, -31, mitte=False, von=.5, weg=1.9, lo=200, hi=5000)
for i in range(7): T.setz('alltag-wuerfel_setzen_2', 18, 1.9*((i + .6)/7)**.55, -30 + .4*i, tempo=1.5, d=.1)
T.setz('alltag-rad_quietscht_1', 18, .9, -38, weg=.4); T.setz('alltag-rad_rollt_allein', 19, .0, -32, mitte=False, von=2.2, weg=.34, lo=200, hi=5000)
# ---- E19: staerkster Schreck. Bei .54 reisst das Gelaender los, bei .74 ist es zu, bei 1.40 schluckt es noch einmal
T.schreck(19, .54, [('schlag_tief', None, 0, 2.2), ('schreck_schlag_2', None, 0, 2.0), ('stahltuer_3', None, 0, 1.4), ('effekt-gitter', None, 0, 1.0), ('schrei_verzerrt_1', None, 0, 1.2), ('geigen_reissen_2', None, .2, 1.3)], .97, weg=1.5, laut=[.5, 1.0, 1.4, 1.4, 1.3, 1.1], druck=5.)
T.schreck(19, .74, [('schreck_schlag_1', None, 0, 1.6), ('maul_schnappen_1', None, .8, .9), ('effekt-kiefer_krachen', None, 0, .5), ('knochen_brechen_1', None, .5, .6), ('effekt-holzkiste_zerfaellt', None, .3, .9), ('stahltuer_1', None, 0, 1.0), ('schrei_verzerrt_2', None, 0, .8)], 1., weg=1.0, laut=[.6, 1.5, 1.5, 1.2, 1.3, 1.2, 1.1], druck=5.)
T.schreck(19, 1.40, [('schlag_tief', None, 0, 1.0), ('schluck_tief_1', None, 1.05, .6), ('effekt-splat', None, 0, .3), ('biss_knacken_1', None, .4, .4)], .62, weg=.35, laut=[.6, 1.5, 1.2, 1.])
T.setz('sog_schnitt_2', 19, .84, -18, mitte=False, von=2.6, weg=.55); T.setz('schluck_tief_2', 19, .95, -17, mitte=False, von=1.05, weg=.5); T.setz('alltag-gluehbirnen_klirren', 19, 1.10, -19); T.setz('alltag-papier_leicht', 19, .95, -26); T.setz('alltag-zitrone_rollt', 19, 1.28, -24, tempo=1.5, lo=200)
# ---- E20: Fliesen wie Dominosteine, sechs Eisenstaebe, sie bremst
for i in range(11): T.setz(f'alltag-wuerfel_setzen_{1 + i % 3}', 20, .02 + .040*i, -20 - .2*(i % 3), d=.14, tempo=1.1 + .03*i, pan=-.3 + .06*i)
for i, q in enumerate((0, .05, .10, .26, .46, .76)): s = .05 + .56*(q + .10); n = ('effekt-eisenriegel_1', 'effekt-eisenriegel_2', 'eisenstange_asphalt_1')[i % 3]; T.setz(n, 20, s, -15.5 + .4*i, weg=1.0, tempo=[.8, .95, 1.1][i % 3], pan=(-.5, .5, -.3, .4, -.2, .1)[i]); T.setz('effekt-saebel', 20, s, -22, mitte=True, tempo=1.2, weg=.3)
T.setz('alltag-schuh_bremst', 20, .44, -27, hi=2500); T.setz('mensch-einatmen_schreck_frau', 20, .50, -19, tempo=1.05)
# ---- E21: Stuhl klappt auf (Ersatz: Messbrett, Holzklotz), der Zaehler schlaegt ans Holz. Fast still, dann "Drei."
T.setz('alltag-stuhl_knarrt', 21, .14, -29, mitte=False, weg=.3, tempo=1.2); T.setz('alltag-messbrett_klack', 21, .42, -19); T.setz('alltag-holzklotz', 21, .78, -17); T.setz('alltag-stoppuhr_klick', 21, 1.16, -24, d=.4); [T.setz('alltag-muenze', 21, s, l, hi=7000, weg=.3) for s, l in ((.98, -31), (1.45, -36))]
# ---- E22: derselbe Schluessel wie in Bild 0, bricht mitten im Drehen ab. Kein Ausblenden
T.setz('alltag-seil_spannt', 22, .02, -33, mitte=False, weg=.5); T.setz('schritt_stein_2', 22, .04, -25, d=.3, hi=900, pan=.4); T.setz('schluessel_dreht', 22, .28, -20, mitte=False, von=.95, weg=.42, pan=.3); T.setz('riegel_2', 22, .92, -18, pan=.3); T.setz('schluessel_dreht', 22, 1.02, -18, mitte=False, von=2.02, weg=2., pan=.3); T.teppich('geigen_steigen_1', t(22), ende(22), -33, auf=.3, ab=.005, von=6, bis=4, lo=150, hoch=7)
# ---- Stille vor jedem Schreck
Z = [(9, .10, .60), (16, .12, .55), (19, .54, .04)]
for e, s, d in Z: T.stille(t(e, s), d, .10)
def platz(ziel=20.):   # Saetze, die zu nah am Hintergrund liegen: Geraeusche und Raum genau dort zuruecknehmen, hoechstens 12 dB
    import schreckton as sk
    m = [sk.moment(x) for x in (T.st, (T.bg*10**(-5/20)) + T.fx)]; q = np.arange(T.N)/kt.SR
    for x, y, k in T.sz:
        i = slice(int(x*100), int(y*100)); d = np.percentile(m[0][i], 75) - np.percentile(m[1][i], 75); n = min(12, max(0, ziel - d))
        if n: g = 10**(-np.interp(q, [x - .10, x + .03, y - .03, y + .10], [0, n, n, 0])/20)[:, None]; T.fx *= g; T.bg *= g; print(f'{k}: Hintergrund {n:.0f} dB zurueck')
platz(); open(B + '/schreck.txt', 'w').write(' '.join('%.3f' % t(e, s) for e, s, _ in Z)); T.fertig(B + '/mix.wav')
