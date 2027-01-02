"""Ton fuer "Zwei Gefesselte im Keller". Liste nach was-waehlst-du/buecher/keller-ton.md, alle Zeiten haengen an Einstellung und Wort.
python3 film/ton-keller.py <build> <ordner mit stimmen> <zentrale/sounds> <klaenge>   ->  <build>/mix.wav und <build>/schreck.txt (Zeiten fuer schreckton.py pruefe)
Schrittzeiten kommen aus <build>/schritte.json (film/keller-schritte.js), der Wortlaut aus keller-zeiten.json."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kurzton; from kurzton import Ton, raum, filt
B, ST, S1, S2 = sys.argv[1:5]; T = Ton(B, ST, [S1, S2], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../was-waehlst-du/buecher/keller-zeiten.json')); t, a, SZ = T.t, T.a, T.SZ
rel = lambda e, k, wort=None, ende=False: a(k, wort, ende) - t(e)   # Zeit eines Wortes in der Einstellung
spricht = lambda x, v=.1, n=.05: any(p - v < x < q + n for p, q, _ in T.sz)
# Raeume: keller = Stein, kurzer Nachhall; oben = durch die Dielen, dumpf, aber Mitten bleiben fuer die Worte; wand = nah hinter der Mauer
kurzton.KLANG.update(keller=lambda x: raum(filt(x, 85), .38, .10, 3200), oben=lambda x: raum(.55*filt(x, 150, 1100) + .45*filt(x, 150, 3000), .30, .09, 1500), wand=lambda x: raum(filt(x, 100, 5200), .45, .13, 2600))
# ---- Stimmen: gerufen lauter, gefluestert etwas leiser, alle klar vorn
L = dict(mann0=(-17, 'keller', -.12), mann1=(-17.5, 'keller', -.15), frau0=(-17.5, 'keller', .15), du0=(-17.5, 'keller', 0), frau1=(-18, 'keller', .08), mann2=(-17.5, 'keller', -.08), du1=(-17.5, 'keller', 0), frau2=(-17.5, 'keller', .08), mann3=(-17, 'keller', -.05), du2=(-17.5, 'keller', 0),
         du3=(-18.5, 'keller', 0), fremder0=(-17.5, 'oben', .1), mann4=(-18.5, 'keller', -.08), frau3=(-18.5, 'keller', .08), mann5=(-18, 'keller', -.05), frau4=(-18, 'keller', .1), mann6=(-18, 'keller', -.1), du4=(-18, 'keller', 0), mann7=(-18, 'keller', -.1), frau5=(-18, 'keller', .15),
         fremder1=(-17.5, 'wand', .15), du5=(-18.5, 'keller', 0), mann8=(-18.5, 'keller', -.15), frau6=(-18.5, 'keller', .15), du6=(-18, 'keller', 0), du7=(-17.5, 'keller', 0), fremder2=(-17.5, 'nah', 0))
assert set(L) == set(T.P['zeilen']), 'Saetze im Plan und im Ton stimmen nicht ueberein'
for k, (l, kl, p) in L.items(): T.stimme(k, l, kl, p)
def leise(n, e, s, laut, drunter=-37, **o): T.setz(n, e, s, drunter if spricht(t(e, s)) else laut, **o)   # unter einem Satz von selbst leiser
aus = t(26, 1.30)   # Lichtschalter: ab hier bricht alles ab
# ---- Raum, Wind, Spannung
T.teppich('raum-kohlenkammer', 0, t(10), -45, auf=.1, ab=.15); T.teppich('raum-kohlenkammer', t(11), aus, -46, auf=.3, ab=.03, von=3)
T.teppich('wind', t(10), t(10, 1.9), -33, auf=.15, ab=.3, von=5, hi=2500); T.teppich('spannung_teppich_1', t(11, .8), t(20), -45, auf=1.5, ab=1., von=1.5, hoch=4)
T.teppich('geigen_steigen_1', t(20), t(21), -36, auf=.3, ab=.05, von=3.2, hoch=12); T.teppich('spannung_teppich_2', t(22), t(25), -45, auf=1., ab=.5, von=2, hoch=3)
T.teppich('geigen_steigen_2', t(25), aus, -45, auf=1., ab=.03, von=1.0, hoch=12); T.teppich('drone_dunkel', t(29, .1), SZ[29][1], -42, auf=.6, ab=.8, von=6)
# ---- Herz ab E11 bis zum Lichtschalter, Schlag fuer Schlag; in den Sprechpausen vorn, unter Saetzen leise, zum Ende schneller
def herz(t0, t1, a0, a1, laut):
    x = t0
    while x < t1 - .25:
        ab = a0 + (a1 - a0)*(x - t0)/(t1 - t0); nah = min([max(p - x - .3, x - q, 0) for p, q, _ in T.sz]); T.setz('herzschlag_handy', 1, x, -43 + (laut + 43)*min(1, nah/.3), nr=2.05, d=round(min(.55, ab), 2)); x += ab
herz(t(11, .55), t(15), .92, .80, -28); herz(t(15), t(18), .78, .70, -27); herz(t(18), t(20, 2.6), .68, .54, -26); herz(t(22), t(25), .62, .54, -26); herz(t(25), aus, .54, .40, -24)
# ---- Schritte auf den Aufsetzpunkten der Fuesse
n = 0
for z, wer, fuss, e in json.load(open(B + '/schritte.json')):
    s = z - t(e); p = (-.08, .08)[fuss == 'Right']
    if wer == 'fremder': T.setz(f'schritt_holz_{(2, 3, 4)[n % 3]}', e, s, -33 if spricht(z) else -24, d=.4, hi=650, pan=p)
    else: leise(f'schritt_stein_{(1, 3, 4)[n % 3]}', e, s, -28, -38, nr=0, d=.38, pan=p)
    n += 1
# ---- E1 bis E9
T.setz('alltag-seil_spannt', 1, 0., -25, mitte=False, von=.1, weg=.45, pan=-.1); leise('alltag-holzstufe_knarrt_1', 1, 1.12, -26, -35, hi=3500); leise('alltag-holzstufe_knarrt_2', 1, 1.90, -26, -35, hi=3500)
leise('alltag-stuhl_knarrt', 2, .10, -28, -36, pan=-.15); leise('alltag-seil_spannt', 2, 1.25, -30, -38, mitte=False, von=.3, weg=.8, pan=.15)
T.setz('lichtschalter_2', 3, .42, -25); leise('alltag-taste_klick', 3, 1.95, -27, -33); leise('alltag-stoff_jacke', 3, 2.15, -30, -37); T.setz('wassertropfen_1', 3, rel(3, 'du0', 'leer.', True) + .22, -29, nr=.20, d=.5)
T.setz('alltag-seil_spannt', 5, .12, -27, mitte=False, von=.3, weg=.6, pan=-.1); T.setz('alltag-tasse_ab', 5, .42, -29, pan=.2); T.setz('alltag-stuhl_knarrt', 5, rel(5, 'mann2', ende=True) + .25, -28, pan=-.1)
T.setz('alltag-stoff_wolle', 7, 0., -38, mitte=False, weg=2.5, hi=5000, pan=.1)
for i, w in enumerate(['Lüge!', 'Das', 'Eben']): T.setz(f'stuhl_{i + 1}', 8, rel(8, 'mann3', w), -33, weg=.7, pan=-.08); T.setz('alltag-stuhl_knarrt_2', 8, rel(8, 'mann3', w) + .05, -37, d=.5)
leise('alltag-stoff_jacke_2', 9, rel(9, 'du2', 'Netz.', True) + .15, -29, -36)
# ---- E10: 1. Schreck. Auto geht aus, Wind, Stille, dann der Schluessel riesig laut im Schloss
T.setz('effekt-motor_aus', 10, .05, -27, mitte=False, von=.5, weg=1.15, hi=1800); SR1 = 1.90
T.schreck(10, SR1, ['schreck_schlag_2', ('schluessel_dreht', .95, 0, .9), ('riegel_1', .80, 0, .44), ('stahltuer_1', None, 0, .8), ('geigen_reissen_2', None, 1.2, .9)], .76, weg=1.05, laut=[.7, 1.5, 1.3, 1.1, 1.1], druck=16.)   # der Schluessel hat eine einzelne spitze Zacke, darum mehr Druck
# ---- E11 bis E14: er ist im Haus
T.setz('tuer_knarrt', 11, .05, -27, mitte=False, von=1.2, weg=1.35, hi=1100, pan=.1); T.setz('mensch-einatmen_schreck_frau', 11, .42, -26)
ab = max(2.4, rel(12, 'fremder0', ende=True) - .30)   # wie E12 in film-keller.js
T.setz('alltag-sand_schieben', 12, .55, -34, hi=6000); T.setz('alltag-eimer_abstellen', 12, ab + .55, -22, hi=1100, von=.45); T.setz('alltag-sand_schieben', 12, ab + .85, -35)
T.setz('wassertropfen_2', 14, rel(14, 'frau3', ende=True) + .12, -30, nr=.38, d=.4)
# ---- E15 bis E19
T.setz('alltag-stoff_jacke_3', 15, 1.55, -38); T.setz('alltag-stoff_jacke', 15, min(4.1, SZ[15][1] - t(15) - 1.15) + .25, -30)
T.setz('alltag-stuhl_knarrt', 16, .18, -32, pan=.1); T.setz('diele_knarrt', 17, .25, -37, hi=800, pan=.1)
T.setz('kratzen_1', 18, .05, -25, mitte=False, von=.5, weg=1.86, lo=250, hi=6500, pan=-.1); T.setz('mensch-einatmen_schreck_frau', 18, 1.72, -24, d=.28)
T.setz('alltag-stoff_jacke_2', 19, .05, -33, weg=.5)
# ---- E20: Stufe fuer Stufe naeher, dann haelt er an. E21: 2. Schreck, drei Schatten
for i, (s, k) in enumerate(zip((.29, 1.03, 1.77, 2.51), ('alltag-holzstufe_knarrt_1', 'alltag-holzstufe_knarrt_2', 'alltag-holzstufe_knarrt_3', 'diele_knarrt'))): T.setz(k, 20, s, -23 + i, nr=.2 if i == 3 else None, d=.5 if i == 3 else None, pan=.15); T.setz(f'schritt_holz_{(2, 3, 4, 2)[i]}', 20, s, -24 + i, d=.4, hi=3000, pan=.15)
T.schreck(21, .05, ['schreck_schlag_2', ('geigen_reissen_2', None, 1.2, 1.2), ('schlag_tief', None, 0, 2.), ('geigen_reissen_1', None, .1, 1.)], .72, weg=1.05, laut=[.7, 1.3, .8, 1.1])
T.setz('erschrecken_1', 21, rel(21, 'fremder1', ende=True) + .15, -30, von=.55, weg=.6)
# ---- E22 bis E26
T.setz('alltag-stoff_jacke', 22, .05, -33, weg=.5); T.setz('alltag-seil_spannt', 23, .02, -37, mitte=False, von=.3, weg=1.)
T.setz('alltag-holzstufe_knarrt_3', 24, min(rel(24, 'du6', ende=True) + .12, SZ[24][1] - t(24) - .1), -23, pan=.15); T.setz('alltag-holzstufe_knarrt_2', 25, rel(25, 'du7', ende=True) + .75, -22, pan=.15)
T.setz('kratzen_1', 26, .25, -31, mitte=False, von=1., weg=.95, lo=400); T.setz('lichtschalter_2', 26, 1.30, -21, d=.2)
# ---- E27: nur Atem und eine Stufe ganz nah. E28: 3. und staerkster Schreck
T.setz('atem_frau', 27, .0, -36, mitte=False, von=.05, weg=.95, hi=5000); T.setz('alltag-holzstufe_knarrt_1', 27, .88, -33, pan=.1, weg=.45)
T.schreck(28, .05, ['schreck_schlag_1', 'schrei_verzerrt_1', 'geigen_reissen_1', 'knochen_brechen_1', ('alltag-taste_klick', None, 0, .2)], 1., weg=1.9, laut=[.6, 1.3, 1.2, .8, .5])
# ---- E29: im Dunkeln knarrt ein Stuhl, ein Seil faellt auf Stein
f = rel(29, 'fremder2', ende=True); T.setz('alltag-stuhl_knarrt_2', 29, f + .30, -25, pan=-.25); T.setz('alltag-ablegen_weich', 29, min(f + .78, SZ[29][1] - t(29) - .12), -20, pan=-.25)
# ---- Stille vor den Schrecks
T.stille(t(10, SR1), .62, .12); T.stille(t(21, .05), .64, .08); T.stille(t(28, .05), .42, .08)
Z = [t(10, SR1), t(21, .05), t(28, .05)]; open(B + '/schreck.txt', 'w').write(' '.join('%.3f' % z for z in Z)); T.fertig(B + '/mix.wav')
