"""Folge 14, Teil C (Kap. 09, 10): der Linienbus. Achsen und Masse siehe e14_busbau.py: Front -x, Tueren rechts = +y, Innenboden z .36.
Ansichten: f = innen waehrend der Fahrt, Montag 5:52 bis 5:58, Morgenlicht. Draussen ist leer (nur Himmel): Strasse, Haeuser und Baeume malt shots3d/_teil_c.js je Bild hinter die Scheiben.
           h = Haltestelle davor, 5:52: Bus von aussen, Tueren offen. Gehweg y 1.95..5.9 (z .12), Bordstein y 1.75, Pfuetze (.6, 1.1), Schild (-6.6, 2.5). Blick nach -y.
           l = der Lauf: Gehweg y 1.95..5.9 ohne Bus, Blick nach +y auf Zaeune und Haeuser, Pfuetzen (-1.0, 3.0) (6.5, 3.2), DU laeuft nach -x.
           Der Bus steht vor dem Haus: dieselbe Baufunktion in der Welt von e14_haus (siehe sets/e14_halt.py).
Anker: fahrer (Sitz), du (neben der Kasse), tuer, becker (Sitz), uhr, schild, spiegel.
Fahrten: sets/fahrten/e14_bus.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e14_busbau import *
from e14_busbau import _k, _box0
from mathutils import Matrix
try:
    from e7_g1hilfe import verlauf, licht_egal
except ImportError:
    pass

ANK = {'fahrer': (-4.33, -.62, .36), 'du': (-4.0, .42, .36), 'tuer': (-4.57, .85, .36), 'becker': (-2.1, .53, .36), 'uhr': (-5.21, .42, 2.5), 'schild': (-5.22, -.32, 2.5), 'spiegel': (-5.11, .02, 2.2), 'stange': (-3.72, .1, .36)}


def morgenlicht(st=1.0):
    """Daemmerung kurz vor sechs: kuehler Himmel, warmer Streifen, Sonne tief von hinten rechts (+x, +y)."""
    bl._world('#b9c8e6', '#ffd2ae', .62 * st)
    bl._sun((78, 0, 118), 1.5 * st, '#ffc48e', 3.0)
    flaechenlicht(-.5, -2.6, 2.2, 8, 1.4, 42 * st, '#dfe6ff', (-.5, 0, 1.2))      # Fuelllicht von der Kameraseite
    flaechenlicht(-1.0, 2.2, 2.0, 7, 1.2, 40 * st, '#ffdcc0', (-1.0, 0, 1.0))


def strassenrand(v):
    import e14_band as band
    asp, geh, bord = mat('#8d8c9c', .92, noise=.16, noise_scale=26, bump=.25), mat('#d8bfa4', .9, noise=.1, noise_scale=3), mat('#e2d6c6', .8, noise=.1)
    box(0, -4.9, -.1, 90, 13.3, .1, asp, 0); box(0, 1.85, -.1, 90, .2, .22, bord, .02); box(0, -9.7, -.1, 90, .2, .22, bord, .02)
    r = random.Random(2)
    L = [(x * .6 - 24, y * .5 + 2.2) for x in range(80) for y in range(8)]
    kisten([((x + r.uniform(-.004, .004), y, .02 + r.uniform(0, .006)), (.585, .485, .1), None) for x, y in L], geh) if False else [_box0(x, y, .012 + r.uniform(-.003, .004), .585, .485, .108, mat(('#dcc4a8', '#d2b89c', '#e2ccb2', '#cbb096')[r.randrange(4)], .9, noise=.08, noise_scale=8), 0) for x, y in L]
    box(0, 4.0, -.08, 90, 4.1, .1, mat('#a08a74', .95), 0); box(0, 13, -.1, 90, 14, .2, mat('#86b257', .95, noise=.25, noise_scale=2), 0); box(0, -17, -.1, 90, 14, .2, mat('#86b257', .95, noise=.25, noise_scale=2), 0); box(0, -11, -.1, 90, 2.4, .21, geh, 0)
    for i in range(-7, 8):
        _box0(i * 6, -3.9, .0, 3, .14, .004, mat('#f4eee0', .8), 0)
    for x, y, a in ((-1.0, 2.9, .75), (6.5, 3.3, .6), (.6, 1.15, .9), (-8, 3.0, .7)):                     # Pfuetzen
        zz = .132 if y > 1.9 else .004
        for g_, dz, m_ in ((1.05, -.0012, mat('#f6e3d6', .5, emit=.35)), (1.0, 0, mat('#e9b9b4', .04, .15, emit=.42, noise=.35, noise_scale=1.1, color2='#9fb4e2'))):      # heller Rand, darin der Morgenhimmel
            for dx, dy, q in ((0, 0, 1), (.5 * a, .12 * a, .62), (-.55 * a, -.1 * a, .5)):
                ball(x + dx, y + dy, zz + dz, a * q * g_, m_, scale=(1, .42, .004), sub=4)
    seite = 1 if v == 'l' else -1
    for fn, y in ((band.mitte, 6.3), (band.fern, 13.5)):
        random.seed(3); bau(fn, -26 if seite > 0 else 28, y if seite > 0 else y * -1 - 5.4, .1, 0 if seite > 0 else 180)
    if v == 'h':                                                     # Hausseite hinter der Kamera und die Strasse hinunter
        for fn, y in ((band.mitte, 7.7), (band.fern, 14.5)):
            random.seed(3); bau(fn, -72, y, .1, 0)
        for fn, y in ((band.mitte, -11.7), (band.fern, -18.9)):
            random.seed(3); bau(fn, -36, y, .1, 180)
    if v == 'l':
        [(cyl(x, 2.3, .1, .07, 4.8, mat('#39405a', .5, .3), r2=.045), cyl(x, 2.3, .1, .12, .5, mat('#39405a', .5, .3), r2=.085), tube([(x, 2.3, 4.8), (x, 2.0, 5.25), (x, 1.2, 5.3)], .035, mat('#39405a', .5, .3)), box(x, 1.0, 5.22, .2, .6, .1, mat('#fff0c8', .4, emit=1.6), .03)) for x in (-10.5, 3.6, 17)]


if __name__ == '__main__':
    for v in ('f', 'h', 'l'):
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
            continue
        G.clear(); reset(14)
        if v == 'f':
            bus(0, 0, tuer=0); buslicht(1.0); morgenlicht()
        else:
            strassenrand(v)
            if v == 'h':
                bus(0, 0, tuer=1); buslicht(1.4)
                cyl(-6.6, 2.6, .12, .045, 2.6, mat('#8a93a3', .4, .5)); cyl(-6.6, 2.6, 0, .32, .05, mat('#f2c53d', .5), rot=(90, 0, 0), bevel=.01).location = (-6.6, 2.6, 2.7); text('H', -6.6, 2.64, 2.7, .42, mat('#3d8f56', .5), rot=(90, 0, 180)); _k(-6.85, -6.35, 2.57, 2.63, 1.5, 2.2, mat('#fff6e4', .6), .01); text('SCHULSTRASSE', -6.6, 2.64, 2.3, .13, mat('#2a2540', .6), rot=(90, 0, 180))
                bau(lambda: bench(0, 0), -9.0, 4.6, .12, 180)
                for y in (-.92, .92):                                    # Scheinwerferkegel im Morgendunst
                    for a in (0, 60, 120):
                        c, q = math.cos(math.radians(a)) * .16, math.sin(math.radians(a)) * .16
                        lichtbahn([((-5.6, y - c, .72 - q), (-5.6, y + c, .72 + q))], (-1, 0, -.05), 6.5, '#ffe9bd', .22)
                    spot(-5.65, y, .72, (-12, y, 0), 160, '#ffe2ae', 50, .6, .06)
            bl._world('#a9bfe6', '#ffd2a8', .8); bl._sun((74, 0, 118 if v == 'l' else 62), 2.6, '#ffc48e', 1.5)
        camera(*{'f': ((-1.6, .1, 1.75), (-5.2, 0, 1.6), 24), 'h': ((-1.5, 6.6, 1.6), (-4.2, 1.2, 1.5), 27), 'l': ((-.5, -2.4, 1.3), (-1.2, 3.2, 1.3), 27)}[v])
        render('e14_bus', v, ANK)
