"""Ton fuer "Waschanlage: Der Handabdruck geht nicht ab. Er ist innen.". Liste nach was-waehlst-du/buecher/waschanlage-ton.md, alle Zeiten haengen an Einstellung, Umschnitt und Wort.
python3 film/ton-waschanlage.py <build> <ordner mit stimmen> <zentrale/sounds> <klaenge>   ->  <build>/mix.wav und <build>/schreck.txt (Zeiten fuer schreckton.py pruefe)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, kurzton as kt
from kurzton import Ton, raum, filt
B, ST, S1, S2 = sys.argv[1:5]; T = Ton(B, ST, [S1, S2], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../was-waehlst-du/buecher/waschanlage-zeiten.json')); t, a = T.t, T.a
D = lambda e: T.SZ[e][1] - T.SZ[e][0]; ende = lambda e: T.SZ[e][1]; SN = lambda e, i=0: T.P['schnitte'][str(e)][i]; u = lambda e, k, wort=None, **o: a(k, wort, **o) - t(e)
# ---- Stimmen. Die ANLAGE kommt aus einem Lautsprecher in der Halle, im Auto hoert man sie dumpfer. Das NAVI ist ein kleines Geraet
kt.KLANG['halle'] = lambda x: raum(filt(x, 260, 4600), .9, .22, 3200); kt.KLANG['halle_zu'] = lambda x: raum(.55*filt(x, 220, 2400) + .45*filt(x, 220, 4600), .6, .14, 2200); kt.KLANG['geraet'] = lambda x: raum(filt(x, 320, 6500), .15, .05, 4000)
for k, l, kl, p in [('du0', -17.5, 'innen', .05), ('du1', -17.5, 'innen', .05), ('anlage0', -17, 'halle', 0), ('du2', -18, 'innen', 0), ('du3', -17.5, 'innen', .05), ('du4', -18, 'innen', .05), ('anlage1', -17, 'halle', 0), ('du5', -17.5, 'innen', -.1), ('du6', -17.5, 'innen', .08), ('anlage2', -17, 'halle_zu', 0), ('du7', -17.5, 'innen', 0), ('du8', -17, 'innen', 0), ('du9', -17.5, 'innen', .05), ('du10', -16.5, 'innen', 0), ('du11', -18, 'innen', -.05), ('anlage3', -17, 'halle_zu', 0), ('du12', -17.5, 'innen', -.05), ('du13', -17, 'innen', 0), ('navi0', -18, 'geraet', 0)]: T.stimme(k, l, kl, p)
def frei(x, d=.3): return min([1] + [max(p - x - d, x - q, 0)/.25 for p, q, _ in T.sz])   # 0 = mitten im Satz, 1 = frei
def unter(n, e, s, laut, tief=-40, rand=.3, **o): f = frei(t(e, s), rand); T.setz(n, e, s, tief + (laut - tief)*f if laut > tief else laut, **o)   # unter einem Satz von selbst leise
# ---- Ersatz fuer "Nasse Hand auf Glas" (fehlt in der Sammlung): weicher Klaps, Teig, kurzes Quietschen. Nur, wenn das Wesen da ist. Drei Fassungen im Wechsel
NR = [0]
def nass(e, s, laut, pan=0., tief=-41):
    v = [1., .86, 1.13][NR[0] % 3]; NR[0] += 1; f = frei(t(e, s)); l = tief + (laut - tief)*f
    T.setz('effekt-klaps_stoff', e, s, l, pan=pan, tempo=.8*v, hi=5200); T.setz('alltag-teig_klatscht', e, s + .004, l - 2, pan=pan, tempo=v, nr=.34, d=.4, hi=6500); T.setz('effekt-squeak', e, s + .05, l - 9, pan=pan, tempo=1.25*v, nr=.0, d=.16, lo=600, hi=5000)
# Ersatz fuer "Waschbuersten von innen": nasse Schlaege im Takt der Drehung, tiefes Rollen darunter
def buersten(e, s0, s1, laut, schritt=.16, pan=0., hi=1500, tief=-41, hoch=0.):
    x = s0; i = 0
    while x < s1:
        unter('alltag-handtuch_klatsch', e, x, laut + hoch*(x - s0)/(s1 - s0) - (i % 3), tief, .12, tempo=[1., .84, 1.16, .93][i % 4], lo=70, hi=hi, pan=pan + .18*(-1)**i); i += 1; x += schritt*(1 + .16*((i*7) % 5 - 2)/2)
# ---- Raum im Auto (Ersatz): dumpfes Brummen, ganz leise, kein Teppich in E16 und E20
for e0, e1, l in [(3, 6, -45), (8, 9, -46), (11, 13, -45), (17, 19, -44)]: T.teppich('raum-keller_waschmaschine', t(e0), ende(e1), l, auf=.5, ab=.4, lo=50, hi=650)
T.teppich('raum-keller_waschmaschine', t(20), ende(20), -52, auf=.05, ab=.05, lo=50, hi=500)   # fast still, nie ganz tot
# ---- Herz ab E4, Schlag fuer Schlag: in Sprechpausen vorn, unter Saetzen leise
def herz(t0, t1, a0, a1, laut):
    x = t0
    while x < t1 - .2:
        ab = a0 + (a1 - a0)*(x - t0)/(t1 - t0); T.setz('herzschlag_handy', 1, x - t(1), -43 + (laut + 43)*frei(x), nr=2.05, d=round(min(.55, ab), 2)); x += ab
herz(t(4, .5), t(6), .92, .84, -28); herz(t(6), t(7), .84, .80, -29); herz(t(8), t(9), .80, .74, -29); herz(t(9, .1), t(10), .74, .64, -26); herz(t(10), ende(10) - .75, .70, .56, -26)
herz(t(11, SN(11) + .2), t(12), .62, .52, -26); herz(t(12), t(13), .54, .60, -28); herz(t(13), ende(13) - .1, .64, .95, -29); herz(t(14, 1.9), t(16), .48, .44, -25); herz(t(16, .1), t(17), .62, .74, -24); herz(t(17), t(18), .62, .58, -27); herz(t(18), t(19), .56, .50, -27); herz(t(19), ende(19) - .15, .48, .36, -24)
# ---- E1, E2: Buersten ab Bild 0, eine wischt bei 0,7 bis 1,5 s ueber die Scheibe. Dann nur der Finger
buersten(1, .0, D(1) - .05, -24, .15, tief=-41); T.teppich('alltag-waschmaschine', t(1), ende(1) + .25, -39, auf=.01, ab=.3, von=2, lo=60, hi=900); T.setz('alltag-handtuch_klatsch', 1, .02, -19, tempo=.9)
unter('alltag-waesche_flattert', 1, .78, -24, -40, .1, pan=-.3, hi=3500); unter('alltag-feuerwehrschlauch_prall', 1, 1.02, -26, -40, .1, mitte=False, weg=.6, hi=2600)
T.setz('effekt-squeak', 2, .36, -36, mitte=False, tempo=.75, hi=4200); T.setz('effekt-squeak', 2, u(2, 'du1', ende=True) + .08, -25, mitte=False, tempo=.62, hi=4200, pan=-.1)
# ---- E3: 1. Schreck, das Band kracht
T.setz('aufzug_ruck_1', 3, .0, -27, mitte=False, von=1.9, weg=.28); T.schreck(3, .30, [('schlag_tief', None, 0, 2.2), ('aufzug_ruck_1', None, 2.35, 1.2), ('stahltuer_1', None, 0, 1.3), ('effekt-metal', None, 0, .9), ('geigen_reissen_2', None, .2, .5)], .76, weg=.85, laut=[.4, 1.4, 1.3, 1.1, .8])
for s, l in [(.62, -27), (.84, -31)]: T.setz('alltag-waesche_flattert', 3, s, l, pan=(-.4 if s < .7 else .4), hi=3000)
T.setz('alltag-hebelschalter', 3, .95, -27, pan=.05)
for s, l in [(2.05, -40), (D(3) - .2, -33)]: T.setz('alltag-wassertropfen', 3, s, l, nr=.0, d=.4, pan=.35)
# ---- E4 bis E6
T.setz('taxi_wassertropfen', 4, .12, -32, nr=.15, d=.5, pan=.3); unter('atem_frau', 4, u(4, 'du2', 'hier.', ende=True) + .1, -34, -42, .05, mitte=False, von=3.0, weg=.5)
for s, l in [(.32, -29), (.62, -31), (1.02, -28), (1.34, -30)]: nass(5, s, l, pan=.1)
T.setz('alltag-stoff_auswringen', 5, 1.72, -25, tempo=.7); T.setz('effekt-squeak', 5, 1.70, -30, mitte=False, tempo=.55, lo=400, hi=3500); T.setz('alltag-stoff_wolle', 5, 1.95, -33, mitte=False, weg=.7, hi=5000)
T.teppich('drone_dunkel', t(5), t(6, .4), -40, auf=.6, ab=.5, von=5)
T.setz('alltag-hebelschalter', 6, .03, -31, tempo=.7); T.setz('alltag-papier_schieben', 6, .30, -28, pan=.1, hi=8000)
pa = (u(6, 'du3', ende=True) + u(6, 'du4'))/2; nass(6, pa - .02, -33, pan=-.35, tief=-36); nass(6, u(6, 'du4', ende=True) + .10, -33, pan=-.3)
# ---- E7: Ventile und Schaum. Unter der Ansage leise, danach schwer aufs Dach (Ersatz: Schaum, Klatscher, Platsch)
T.setz('alltag-hebelschalter', 7, .04, -24); T.setz('effekt-luftbremse', 7, .10, -28, weg=.35)
T.teppich('alltag-schaum', t(7, 1.05), u(7, 'anlage1', ende=True) + t(7), -38, auf=.3, ab=.1, bis=.75, lo=200, hi=5000); s7 = u(7, 'anlage1', ende=True) + .05; T.teppich('alltag-schaum', t(7, s7), ende(7) + .1, -29, auf=.15, ab=.5, bis=.75, lo=150, hi=4200)
x = 1.15; i = 0
while x < D(7) - .05: unter('alltag-handtuch_klatsch', 7, x, -23 - 1.5*(i % 3), -39, .1, tempo=[.72, .9, .66, .8][i % 4], lo=50, hi=1600, pan=[-.4, .2, .45, -.1][i % 4]); x += [.23, .17, .29, .2][i % 4]; i += 1
T.setz('effekt-splat', 7, s7 + .12, -25, hi=3500)
# ---- E8, E9
T.teppich('alltag-schaum', t(8), ende(8), -45, auf=.2, ab=.3, bis=.75, lo=200, hi=2500)
for i in range(6): unter('alltag-glas_wischen', 8, .85 + .2917*(i + .45), -25 - i % 2, -38, .05, pan=.15*(-1)**i); i % 2 == 0 and unter('effekt-squeak', 8, .85 + .2917*(i + .45), -31, -42, .05, d=.2, tempo=.9 + .05*i, hi=4500)
T.setz('alltag-handtuch_klatsch', 8, 3.1, -34, tempo=1.3)
T.setz('ausatmen_wasser_1', 9, .42, -30, mitte=False, von=.15, weg=1.0, hi=5000); nass(9, 1.10, -25, pan=-.25); nass(9, 2.10, -23, pan=.1, tief=-34); nass(9, 3.05, -24, pan=.4, tief=-37); nass(9, D(9) - .2, -28, pan=-.35)
# ---- E10: Stoff saugt sich voll, Spannung steigt und reisst vor dem Wasser ab
T.teppich('drone_dunkel', t(10), ende(10) - .5, -29, auf=.6, ab=.1, von=1, hoch=5); T.teppich('spannung_steigt', ende(10) - 3.9, ende(10) - .5, -33, auf=.5, ab=.1, bis=3.9, hoch=4)
for s, v, l in [(.45, .5, -27), (1.25, .42, -26), (2.1, .46, -25), (2.85, .38, -24)]: T.setz('alltag-stoff_auswringen', 10, s, l, tempo=v, hi=5000); T.setz('effekt-schlamm_loest', 10, s + .35, l - 4, tempo=.6, hi=2200)
T.setz('110-holz_biegt', 10, 2.4, -32, mitte=False, weg=1.0, hi=3000)
# ---- E11: 2. Schreck, Hochdruck trifft Blech. Dann die Kurbel, ruckweise alle 0,62 s
c11 = SN(11); T.schreck(11, .067, [('schlag_tief', None, 0, 2.0), ('alltag-feuerwehrschlauch_prall', None, 0, 1.3), ('effekt-wasserstrahl', None, 0, 1.3), ('stahltuer_2', None, 0, 1.0), ('geigen_reissen_1', None, .1, .8)], .68, weg=c11 - .15, laut=[.55, 1.4, 1.2, 1., .8])
T.teppich('effekt-wasserstrahl', t(11, .1), t(11, c11), -25, auf=.1, ab=.25, bis=4.2, lo=250, hi=7000); T.teppich('effekt-wasserstrahl', t(11, c11 - .1), ende(11), -44, auf=.1, ab=.3, bis=4.2, lo=150, hi=1400)
T.setz('mensch-einatmen_schreck_frau', 11, .42, -22)
def kurbel(e, s0, s1, takt, laut, tief=-39, pan=.25):
    s = s0; i = 0
    while s < s1 - .1: unter('alltag-fensterkurbel', e, s + .10, laut, tief, .05, nr=[.30, .52][i % 2], d=round(min(.34, takt*.6), 2), tempo=[.9, .82][i % 2], pan=pan); s += takt; i += 1
kurbel(11, 1.5, D(11), .62, -25)
T.setz('alltag-stoff_wolle', 11, SN(11, 1) - .3, -37, mitte=False, weg=.5)
# ---- E12, E13: Heizung. E14: 3. Schreck, die Duesen spucken
unter('alltag-messbrett_klack', 12, 1.12, -27, -37, .05); T.setz('alltag-hebelschalter', 12, .30, -30, tempo=.8)
T.teppich('raum-tischventilator', t(12, .9), t(14, .80), -33, auf=1.2, ab=.25, lo=60); T.teppich('wind', t(12, .9), t(14, .80), -43, auf=1.2, ab=.25, von=5, lo=150, hi=1500); T.teppich('effekt-wasserstrahl', t(12), ende(13), -44, auf=.2, ab=.5, bis=4.2, lo=150, hi=1300)
T.setz('alltag-laub_rascheln', 12, D(12) - .55, -33, lo=1500, tempo=.8)
T.setz('alltag-stoff_wolle', 13, .18, -28, mitte=False, von=.3, weg=1.25, hi=5000); T.setz('alltag-stoff_auswringen', 13, .9, -34, tempo=.6)
T.setz('effekt-mond_sog', 14, .0, -21, mitte=False, von=.05, weg=.80, hi=5000); T.setz('effekt-fluessig_gurgelt', 14, .84, -36, mitte=False, von=.7, weg=.38)
T.schreck(14, SN(14) + .30, [('schlag_tief', None, 0, 2.0), ('eigene-gift-spritzer', None, .2, .8), ('effekt-luftbremse', None, 0, .6), ('station4_wasser_schiesst', None, .3, .6), ('geigen_reissen_2', None, .2, .5), ('schrei_verzerrt_2', None, 0, .35)], .80, weg=.62, laut=[.5, 1.3, 1., 1.2, .8, .7])
T.teppich('effekt-fluessig_gurgelt', t(14, 1.5), ende(14), -38, auf=.1, ab=.3, von=.7, bis=1.1, hi=3500); T.teppich('alltag-schaum', t(14, 1.5), ende(14), -42, auf=.1, ab=.4, bis=.75, lo=250, hi=3500); T.setz('effekt-motor_aus', 14, u(14, 'du10', ende=True) + .05, -30)
# ---- E15: zehn neue Haende, eine nach der anderen, wandern um den Kopf. E16 fast still
for i, s in enumerate([.02, .15] + [.42 + .13*j for j in range(5)] + [1.28, 1.41, 1.54] + [1.78, 1.91]): nass(15, s + .03, -25 + .35*i, pan=-.75 + 1.5*i/11)
T.teppich('drone_dunkel', t(15), t(16, .15), -36, auf=.5, ab=.15, von=6, hoch=5)
T.setz('alltag-stoff_wolle', 16, .25, -37, mitte=False, von=.1, weg=.6, hi=3500); T.setz('alltag-stoff_wolle', 16, 1.0, -35, mitte=False, von=1.5, weg=1.25, hi=3500, pan=.1); T.setz('110-holz_biegt', 16, .55, -38, mitte=False, weg=.5, hi=2500)
for s, l, p in [(2.50, -27, .3), (2.68, -30, .4), (2.86, -31, .45)]: nass(16, s, l, pan=p)
# ---- E17 bis E19
kurbel(17, .1, D(17), .42, -28, pan=-.2); T.setz('alltag-stoff_jacke', 17, 2.05, -36, pan=-.2)
T.teppich('raum-trafo_brummen', t(18), ende(19), -39, auf=.6, ab=.05, lo=60, hoch=6); T.setz('alltag-hebelschalter', 18, .04, -27)
x = .42
while x < D(18): unter('effekt-plopp', 18, x, -34, -43, .05, tempo=.7); x += .84   # die Drei blinkt
buersten(18, .4, D(18), -34, .5, tief=-42, hi=900)
g = T.P['zeilen']['du13']['w']; bB = next(q for q in g if q['t'].startswith('B'))['a'] - t(19); sb = next(q for q in g if q['t'].startswith('Schreib'))['a'] - t(19); kurbel(19, bB - .1, sb - .1, .37, -27, -41, .2); buersten(19, .2, D(19) - .05, -31, .30, tief=-44, hi=1000, hoch=3)
T.teppich('geigen_steigen_2', t(19), ende(19), -40, auf=.3, ab=.03, von=9.2 - D(19), bis=D(19) + 1, lo=150); T.teppich('spannung_steigt', ende(19) - 3.9, ende(19), -44, auf=.5, ab=.03, bis=3.9, hoch=4); T.setz('taxi_gurt_klickt', 19, .1, -38)
# ---- E20: kurzer Zweiklang, der Satz, dann fast still. Ein Tropfen
T.setz('effekt-ding', 20, .05, -24, d=.30, tempo=1.5, hi=6000); T.setz('effekt-ding', 20, .17, -24, d=.22, tempo=2., hi=6000)
T.setz('alltag-wassertropfen', 20, SN(20) + .55, -25, nr=.0, d=.42); T.setz('mensch-einatmen_schreck_frau', 20, SN(20, 1) + .30, -37, tempo=.7, hi=4000)
# ---- E21: der Himmel reisst von hinten nach vorn (Ersatz: Naht in drei Tonhoehen), dann 4. und staerkster Schreck: Hand auf Glas. Danach laufen die Buersten an, kein Ausblenden
for s, v, l, p in [(.10, .55, -17, .0), (.24, .42, -16, -.1), (.42, .62, -15, -.2)]: T.setz('alltag-naht_reissen', 21, s, l, mitte=False, tempo=v, pan=p)
T.setz('alltag-papier_zerreissen', 21, .10, -20, mitte=False, von=.25, weg=.60, tempo=.7, pan=-.1); T.setz('alltag-waesche_flattert', 21, .72, -19, pan=-.2, tempo=.8)
S = t(21, 1.0); T.schreck(21, 1.0, [('schreck_schlag_1', None, 0, 3.), ('schrei_verzerrt_1', None, 0, 2.), ('geigen_reissen_2', None, .2, 1.9), ('effekt-splat', None, 0, .3, None, 5000), ('knochen_brechen_1', None, .5, .6), ('glas_zerbricht_1', None, 0, .9)], 1., weg=2.1, laut=[.45, 1.4, 1.3, 1.1, .8, .7], druck=5.)
T.schreck(21, 1.58, ['schlag_tief', ('schrei_verzerrt_2', None, 0, .9), ('effekt-splat', None, 0, .3, None, 5000), ('effekt-klaps_stoff', None, 0, .3)], .66, weg=.7, laut=[.6, 1.1, 1.2, 1.]); T.schreck(21, 2.62, [('schreck_schlag_2', None, 0, 1.2), ('geigen_reissen_1', None, .1, 1.2), ('effekt-splat', None, 0, .3, None, 5000), ('knochen_brechen_2', None, .5, .8)], .74, weg=1.6, laut=[.6, 1.2, 1., .9])
T.teppich('alltag-feuerwehrschlauch_prall', t(21, 1.25), ende(21), -21, auf=.9, ab=.01, bis=2., hoch=5); T.teppich('alltag-waschmaschine', t(21, 1.2), ende(21), -21, auf=.7, ab=.01, von=1, hoch=5); buersten(21, 1.3, D(21), -20, .11, hi=3500, hoch=5)
for s in (1.9, 2.15, 2.9, 3.2, 3.5): T.setz('effekt-squeak', 21, s, -19, tempo=.55 + .05*(s % 1), lo=300, hi=5000, pan=-.1)
# ---- Stille vor jedem Schreck
Z = [(3, .30, .95), (11, .067, .55), (14, SN(14) + .30, .60), (21, 1.0, .05)]
for e, s, d in Z: T.stille(t(e, s), d, .12)
open(B + '/schreck.txt', 'w').write(' '.join('%.3f' % t(e, s) for e, s, _ in Z)); T.fertig(B + '/mix.wav')
