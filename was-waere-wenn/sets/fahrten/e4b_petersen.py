"""Kamerafahrten im Haus von Herrn Petersen. Namen: e4b_petersen_<id>. Tag: ohne Zusatz, Nacht: gleiche Kamera mit n am Ende.
Rechnen: python3 sets/e4b_petersen.py --view a|c|d|n --fahrt <id,id|alle> [--final]      a = Kueche Tag, c = Flur Tag, d = von der Haustuer (Abend), n = Kueche Nacht
Welche Waende fuer die Kamera weg muessen, steht je Fahrt dabei (sichtbar)."""
_fl = 4 if '--final' in sys.argv else 0
_will = sys.argv[sys.argv.index('--fahrt') + 1]


def L(id, *P, weg='', **k):
    if _will != 'alle' and id not in _will.split(','):
        return
    sichtbar(' '.join(G), True)
    if weg:
        sichtbar(weg, False)
    fahrt('e4b_petersen', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': _fl, **k})


OFFEN = FLUR + ' vorn'
if ANSICHT in ('a', 'n'):
    n = 'n' if ANSICHT == 'n' else ''
    tuer(0)
    # 1 Totale, langsam seitlich heran: ganze Kueche, Tisch in der Mitte
    L('total' + n, ((-1.35, -3.25, 1.62), (.05, .7, .92), 27), ((-.55, -2.95, 1.5), (.05, .7, .9), 27), weg=OFFEN)
    # 2 Halbnah auf den Tisch im Profil: Gast links, Petersen rechts (Stuhl schieben, Gespraech, Tassen)
    L('tisch' + n, ((-.4, -2.7, 1.32), (-.05, .6, .84), 31), ((-.2, -2.35, 1.24), (-.05, .6, .84), 31), weg=OFFEN)
    # 3 Fuss, Boden, Stuhlbein
    L('fuss' + n, ((-1.3, -.84, .42), (-.36, .5, .2), 32), ((-1.4, -.84, .4), (-.46, .5, .2), 32), weg=OFFEN)
    # 3b gespiegelt: der Gast schiebt den Stuhl gegenueber raus (Epilog)
    L('fussr' + n, ((1.3, -.84, .42), (.36, .5, .2), 32), ((1.4, -.84, .4), (.46, .5, .2), 32), weg=OFFEN)
    # 4 Ueber die Schulter des Gastes auf Petersen, dahinter Herd und Kuchen
    L('petersen' + n, ((-1.42, -1.3, 1.36), (.42, .72, .98), 31), ((-1.18, -1.36, 1.3), (.46, .72, .98), 31), weg='vorn')
    # 5 Ueber Petersens Schulter auf den Gast, dahinter Schrank und Buecher
    L('gast' + n, ((1.42, -1.3, 1.4), (-.46, .74, .86), 31), ((1.18, -1.36, 1.34), (-.5, .74, .86), 31))
    # 6 Zum Fenster: beide am Tisch, dahinter Spuele und Fenster (nachts brennt draussen die Lampe)
    L('fenster' + n, ((-2.08, 2.86, 1.56), (-.04, .6, 1.0), 31), ((-1.86, 2.62, 1.5), (-.02, .56, 1.02), 31), weg='hinten schrank')
    # 7 Abtropfgitter vor dem Fenster (Ente-Tasse)
    L('gitter' + n, ((.92, -.2, 1.3), (1.5, -1.3, 1.02), 34), ((1.04, -.32, 1.24), (1.48, -1.3, 1.02), 34))
    # 7b Ruhig aufs Fenster: die Lampe draussen
    L('lampe' + n, ((1.36, 1.0, 1.5), (2.0, -1.6, 1.58), 36), ((1.4, .7, 1.5), (2.02, -1.6, 1.58), 36), weg='tisch haengelampe')
    # 8 Schrank mit Platz fuer den offenen Koffer, Seekarte, Bullauge
    L('schrank' + n, ((-.35, .3, 1.62), (-1.3, 2.0, 1.45), 28), ((-.55, .42, 1.6), (-1.3, 2.0, 1.45), 28), weg='tisch haengelampe')
if ANSICHT == 'c':
    # Koffer an der Flurwand, langsam heran
    L('koffer', ((-1.15, -2.2, 1.12), (.8, -2.85, .44), 29), ((-.75, -2.36, .96), (.8, -2.8, .36), 29), weg='flurlinks')
    # Flur mit Haustuer, aus der Kuechentuer gesehen
    L('flur', ((-.42, -1.42, 1.5), (.36, -3.8, .78), 21), ((-.42, -1.72, 1.44), (.38, -3.8, .76), 21))
if ANSICHT == 'd':
    # Durch die offene Haustuer bis in die Kueche (Kapitel 15): Kamera auf der Treppe
    L('haustuer', ((.2, -5.45, 1.34), (-.06, .6, .9), 34), ((.18, -5.15, 1.32), (-.06, .6, .88), 34), ((.16, -4.85, 1.3), (-.06, .6, .86), 34))
    L('haustuernah', ((.16, -4.5, 1.3), (-.08, .6, .74), 42), ((.13, -4.0, 1.26), (-.08, .6, .74), 42))
