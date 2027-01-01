"""Ton fuer "40 Meter hoch: Der Retter klopft". Liste nach was-waehlst-du/buecher/gondel-ton.md, alle Zeiten haengen an Einstellung und Wort.
python3 film/ton-gondel.py <build> <ordner mit stimmen> <zentrale/sounds> <klaenge>   ->  <build>/mix.wav und <build>/schreck.txt (Zeiten fuer schreckton.py pruefe)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kurzton import Ton
B, ST, S1, S2 = sys.argv[1:5]; T = Ton(B, ST, [S1, S2], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../was-waehlst-du/buecher/gondel-zeiten.json')); t, a = T.t, T.a
# ---- Stimmen: gerufen lauter, gefluestert leiser, alle klar vorn
for k, l, kl, p in [('retter0', -17, 'glas', .12), ('du0', -17, 'innen', 0), ('du1', -18, 'innen', 0), ('du2', -17.5, 'innen', -.05), ('jonas0', -18.5, 'innen', .05), ('retter1', -17, 'glas', 0), ('du3', -17, 'innen', 0), ('du4', -17.5, 'innen', 0), ('retter2', -18, 'glas', 0), ('du5', -17.5, 'innen', 0), ('du6', -18.5, 'innen', 0), ('retter3', -17.5, 'offen', 0), ('retter4', -17, 'glas', -.1), ('du7', -17.5, 'innen', .05), ('retter5', -17, 'glas', 0), ('du8', -17, 'innen', 0), ('retter6', -17.5, 'glas', 0), ('du9', -17.5, 'innen', -.05), ('du10', -18, 'innen', .05), ('du11', -17.5, 'innen', -.05), ('retter7', -17.5, 'nah', 0)]: T.stimme(k, l, kl, p)
# ---- Sturm: innen dumpf und ganz leise, draussen offen. Kein Teppich in E10 und E14
inn = dict(hi=900, lo=70)
for e0, e1, l in [(1, 2, -39), (4, 7, -43), (8, 9, -40), (10, 10, -46), (13, 17, -42), (19, 20, -43)]: T.teppich('raum-sturmwind', t(e0), T.SZ[e1][1], l, auf=.35, ab=.35, **inn)
T.teppich('turm_sturm', t(3), T.SZ[3][1], -35, auf=.3, ab=.4, lo=90, hi=4500); T.teppich('effekt-wind', t(3, 1.8), t(3, 5.2), -38, auf=.8, ab=.8)
T.teppich('wind', t(11), T.SZ[11][1], -37, auf=.3, ab=.5, von=5, hi=2500); T.teppich('drone_dunkel', t(11, .3), T.SZ[11][1], -38, auf=1.0, ab=.4, von=3, hoch=4)
T.teppich('turm_sturm', t(12), t(12, 1.45), -27, auf=.15, ab=.45, lo=90, hi=4500, von=6); T.teppich('wind', t(12, 2.9), T.SZ[12][1], -33, auf=.5, ab=.3, von=8, hi=2500)
T.teppich('turm_sturm', t(18), T.SZ[18][1], -26, auf=.2, ab=.3, lo=90, hi=5000, von=10); T.teppich('wind', t(23), T.SZ[23][1], -42, auf=.8, ab=.9, von=12, hi=1800)
# ---- Herz ab E4, Schlag fuer Schlag (Regel 16 in zentrale/bewegung.md: in den Sprechpausen laut und vorn, mit der Angst schneller, danach ruhiger); unter Saetzen leise
def herz(t0, t1, a0, a1, laut):   # a0 -> a1 = Abstand der Schlaege am Anfang und Ende
    x = t0
    while x < t1 - .2:
        ab = a0 + (a1 - a0)*(x - t0)/(t1 - t0); nah = min([max(p - x - .3, x - q, 0) for p, q, _ in T.sz]); T.setz('herzschlag_handy', 1, x - t(1), -43 + (laut + 43)*min(1, nah/.3), nr=2.05, d=round(min(.55, ab), 2)); x += ab
herz(a('du2'), t(8), .88, .76, -27); herz(t(8), t(12), .74, .62, -25); herz(t(13), T.SZ[14][1] - .55, .46, .60, -24); herz(t(15, 1.2), t(16) - .1, .43, .56, -23)
herz(t(17), T.SZ[17][1], .66, .54, -25); herz(t(19), t(20), .58, .52, -25); herz(t(20), t(21, .3), .52, .42, -28)
n = 0   # E16: im Takt seines Fingers
while .82*n < T.SZ[16][1] - t(16) - .15:
    x = t(16, .82*n); nah = min([max(p - x - .3, x - q, 0) for p, q, _ in T.sz]); T.setz('herzschlag_handy', 16, .82*n, -43 + 18*min(1, nah/.3), nr=2.05, d=.55); T.setz('turm_klopfen', 16, .82*n, -35 if n else -30, nr=1.34, d=.3); n += 1
# ---- E1 bis E3
T.schreck(1, 0.0, [('schreck_schlag_2', None, 0, 1.2), ('klopfen', 1.24, 0, .3), ('faust_tuer_1', None, 0, .4)], .72, weg=.6, laut=[.6, 1.3, .7])
for s, l, nr in [(.26, -15, .60), (.52, -15, 1.24)]: T.setz('klopfen', 1, s, l, nr=nr, d=.3, pan=.1)
e1 = a('retter0', ende=True) - t(1)
for s, l, nr in [(e1 + .05, -16, .60), (e1 + .27, -15, 1.24)]: T.setz('klopfen', 1, s, l, nr=nr, d=.3, pan=.1)
T.setz('mensch-einatmen_schreck_frau', 1, .10, -23, pan=-.15)
T.setz('papier', 2, .10, -25, von=2.9, pan=.2, hi=3500); T.setz('mast_aechzt_1', 3, 4.8, -31, von=.9, weg=3)
# ---- E4 bis E11
T.setz('alltag-stoff_wolle', 4, 0., -37, mitte=False, weg=2.6, hi=6000); T.setz('mensch-zaehneklappern', 4, .1, -38, mitte=False, weg=2.4)
T.setz('holz_frost_1', 5, .3, -33, mitte=False, von=4.1, weg=2.4)
for s in (.30, .78): T.setz('alltag-taste_klick', 6, s, -24, pan=-.1)
T.setz('alltag-stoff_jacke', 6, 1.35, -31); T.setz('turm_eisen_knarrt', 7, .25, -34, pan=.1)
T.setz('funk_1', 9, .55, -32, lo=500, hi=3200, pan=.1, mitte=False, weg=.9)
# ---- E12: 2. Schreck. Vorher Stille, dann rutscht die Klemme, dann der harte Stopp
T.setz('turm_eisen_knarrt', 12, .75, -31, weg=1.2); T.setz('effekt-schnur_sirrt', 12, 2.12, -25, mitte=False, weg=.50, tempo=1.25, lo=300)
T.schreck(12, 2.64, [('schlag_tief', None, 0, 2.2), ('aufzug_ruck_1', None, 2.35, 1.3), ('stahltuer_1', None, 0, 1.2), ('alltag-gluehbirnen_klirren', None, .3, .7)], .72, weg=1.3, laut=[.55, 1.2, 1.2, 1.]); T.setz('alltag-sand_schieben', 12, 3.0, -29)
for s, nr in [(.10, .0), (.36, .60), (1.50, .60), (1.76, 1.24)]: T.setz('klopfen', 13, s, -30 if s < .5 else -35, nr=nr, d=.3, pan=-.15, hi=2600)
T.setz('turm_eisen_knarrt', 13, .5, -39, tempo=.9)
# ---- E15: 3. Schreck, Faeuste drueben
T.schreck(15, .05, [('faust_tuer_1', None, 0, .5, 110), ('effekt-faust_kunststoff', None, 0, None, 150), ('klassentreffen_faeuste_stahl', None, 0, .6, 150), ('alltag-gluehbirnen_klirren', None, .3, .6)], .86, weg=.8, laut=[.6, 1.1, 1.4, 1.5])
for s in (.32, .60, .86): T.setz('effekt-faust_kunststoff', 15, s, -17, pan=.15); T.setz('faust_tuer_1', 15, s, -20, d=.3, pan=.1, hi=2500)
T.setz('alltag-glas_wischen', 15, 1.15, -31); T.setz('papier', 15, 1.62, -27, von=2.9, pan=.15, hi=3500); T.setz('holz_frost_1', 15, 3.0, -34, mitte=False, von=7.6, weg=1.6)
# ---- E17 bis E21
T.setz('alltag-stoff_jacke_2', 17, .45, -28); T.setz('frau_schluchzt', 17, a('du9', ende=True) - t(17) + .55, -28, von=8.3, d=1.1)
for s in (.3, .6, .9, 1.9, 2.2, 2.5): T.setz('effekt-faust_kunststoff', 18, s, -30, pan=.35, hi=1500)
T.setz('aufzug_ruck_2', 18, 1.66, -19, von=2.3, weg=1.5); T.teppich('geigen_steigen_1', t(18, .2), t(19, .2), -33, auf=.5, ab=.5, von=8, hoch=8)
T.setz('alltag-hebelschalter', 19, .85, -29, pan=-.2)
R = T.SZ[20][1] + .38; T.teppich('geigen_steigen_2', t(20), R, -44, auf=1., ab=.05, von=5, hoch=13); T.teppich('spannung_steigt', R - 4.1, R, -42, auf=1., ab=.05, bis=4.1, hoch=14)
x = .2; i = 0
while t(20, x) < T.SZ[20][1] - .05:   # dieselben Zeiten wie Kl in film-gondel.js
    ged = any(p - .1 < t(20, x) < q + .05 for p, q, _ in T.sz); T.setz('klopfen', 20, x, -38 if ged else -23 + .5*i, nr=(.60, 1.24)[i % 2], d=.3, pan=-.2, hi=3200); i += 1; u = min(1, x/7); x += .85 + (.36 - .85)*u*1
T.setz('raum-sturm', 21, .0, -18, mitte=False, von=6.2, weg=.60)
T.setz('alltag-sand_schieben', 21, 1.15, -33, weg=1.1); T.setz('atem_frau', 21, 1.72, -29, von=.05, weg=.5, hi=5000)
# ---- E22: 4. und staerkster Schreck, danach nur Wind
T.schreck(22, .067, ['schreck_schlag_1', 'schrei_verzerrt_1', 'geigen_reissen_1', 'glas_zerbricht_1', 'knochen_brechen_1'], 1., weg=1.75, laut=[.6, 1.2, 1.2, 1., .6])
T.teppich('drone_dunkel', t(23, .1), T.SZ[23][1], -39, auf=.8, ab=.7, von=6); T.setz('holz_frost_1', 23, .6, -36, mitte=False, von=4.1, weg=2.2)
T.setz('klopfen', 23, a('retter7', ende=True) - t(23) + .45, -15, nr=1.24, d=.34)
# ---- Stille vor jedem Schreck
for e, s, d in [(12, 2.12, .55), (15, .04, .55)]: T.stille(t(e, s), d, .15)
Z = [t(1), t(12, 2.64), t(15, .05), t(22, .067)]; open(B + '/schreck.txt', 'w').write(' '.join('%.3f' % z for z in Z)); T.fertig(B + '/mix.wav')
