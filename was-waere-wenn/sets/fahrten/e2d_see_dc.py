"""Folge 2, Kapitel 20 winken (Teil D). DU schaut in den Bootsbildern nach links, die Angler nach rechts (Kamera immer auf der Ostseite der Achse)."""
if ANSICHT == 'm1':      # Loch im Boden, Fuesse nass
    L('dc1', (IMS(1.2, 1.9, 1.3), IMS(-.62, .3, 1.09), 28), (IMS(.8, 2.0, 1.27), IMS(-.66, .3, 1.11), 28))      # Halbnah, Halbprofil
    L('dc2', (IMS(.92, 1.0, 1.02), IMS(-.34, .3, .22), 30), (IMS(.72, 1.08, .98), IMS(-.34, .3, .22), 30))         # Fuss im Loch
    L('dc3', (UMS(-.15, 3.7, 1.15), UMS(-.1, .1, .68), 29), (UMS(-.65, 3.6, 1.1), UMS(-.15, .1, .70), 29))         # Profil, ganzes Boot
    L('dc4', ((1.15, 93.0, 2.1), (6.4, 60, -4.6), 28), ((1.6, 92.9, 2.1), (6.6, 60, -4.6), 28))                      # hinter DU, Blick zum Ufer
    L('dc5', (IMS(1.12, 1.02, 1.32), IMS(-.76, .32, 1.28), 26), (IMS(.72, .98, 1.28), IMS(-.76, .32, 1.29), 26))    # Gesicht gross
    L('dc10', ((10.5, -9.5, 3.7), (3, 40, -1.6), 38), ((9.7, -9.4, 3.8), (2.6, 40, -1.6), 38))                       # sehr weit: Angler vorn, Schwan winzig
if ANSICHT == 'm2':      # Wasser am Knie, hinten eingetaucht
    L('dc6', (UMS(.5, 3.6, 1.35), UMS(-.2, .1, .62), 29), (UMS(.0, 3.6, 1.3), UMS(-.25, .1, .62), 29))             # Halbprofil, ganzes Boot
    L('dc7', (UMS(1.7, .85, 1.45), UMS(-.72, .34, 1.12), 27), (UMS(1.5, 1.15, 1.42), UMS(-.72, .34, 1.12), 27))   # Halbnah mit Platz fuer die Karte
    L('dc8', ((4.5, 5.0, 2.6), (3.0, 88.4, .55), 350), ((3.7, 5.0, 2.6), (3.0, 88.4, .55), 350))                   # Tele vom Ufer
    L('dc9', ((8.6, -3.2, 1.6), (4.8, 40, .1), 50), ((8.1, -3.2, 1.6), (4.6, 40, .1), 50))                         # ueber die Schulter der Angler
    L('dc18', ((8.6, 100.5, 3.9), (1.6, 80, -1.9), 36), ((8.2, 101.4, 4.2), (1.7, 80, -1.9), 36))                  # Schluss: von hinten oben, allein auf dem See
    L('dc19', (UMS(.8, 1.75, 1.75), UMS(-.5, .25, .66), 28), (UMS(.5, 1.8, 1.7), UMS(-.52, .25, .68), 28))         # von oben: Wasser im Boot
if ANSICHT == 'leer':    # Anglerufer
    L('dc14', ((1.7, 11.4, 1.35), (-.05, 8.5, .98), 33), ((1.4, 11.6, 1.35), (-.05, 8.5, .98), 33))                # Irmi
    L('dc15', ((2.0, .5, 1.75), (-1.5, -1.6, 1.35), 32), ((1.7, .7, 1.75), (-1.5, -1.6, 1.35), 32))                # Quast
    L('dc16', ((5.9, .1, 1.95), (5.1, -3.0, 1.55), 30), ((5.7, 0, 1.95), (5.1, -3.0, 1.58), 30))                   # Pelin
    L('dc17', ((-10.4, 22.2, .7), (-14.0, 25.0, .22), 36), ((-10.0, 22.6, .7), (-14.0, 25.0, .22), 36))            # Reiher
    # Reihe 2 und die Plaetze direkt vor der Kamera ohne Rute (sonst laufen Rute und Schnur durch die Gesichter)
    def _dc_ruten(aus, frei=()):
        for _i, _a in enumerate(ANGLER):
            if _a['reihe'] == 0 and not 43 <= _i <= 47 and _i not in frei:
                continue
            _b, _q = _a['blick'] - 90, 1 if _i % 2 else -1
            _c, _s = math.cos(math.radians(_b)), math.sin(math.radians(_b))
            _T = (_M.Translation((_a['x'] + _c * .36 * _q - _s * .5, _a['y'] + _s * .36 * _q + _c * .5, 0)) @ _M.Rotation(math.radians(_b * .4), 4, 'Z')).inverted()
            for _n in KRAM:
                _o = bpy.data.objects[_n]
                _p = _T @ (_o.matrix_basis @ (sum((Vector(_e) for _e in _o.bound_box), Vector()) / 8))
                if abs(_p.x) < .1 and -.7 < _p.y < 3.8 or _i in frei and (_o.matrix_basis.translation.xy - Vector((_a['x'], _a['y']))).length < .7:
                    _o.hide_render = aus
    _w = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
    if 'alle' in _w or {'dc12', 'dc13', 'dc20'} & set(_w):
        _dc_ruten(True)
        L('dc12', ((11.4, 4.7, 2.05), (3.4, .1, .72), 28), ((10.8, 4.7, 2.0), (3.0, .1, .72), 28))                 # die Reihe entlang
        L('dc20', ((8.7, 5.0, 1.95), (6.5, .4, 1.0), 26), ((8.2, 5.0, 1.95), (6.1, .4, 1.0), 26))                  # Gesichter der Reihe: alle winken
        _dc_ruten(True, (36, 38))      # Platz fuer den Zeigearm: Nr. 36 und 38 fehlen in dc13 (auch im Shot weglassen)
        L('dc13', ((10.1, 3.5, 1.5), (7.7, 1.3, .98), 30), ((9.8, 3.7, 1.47), (7.65, 1.3, .98), 30))               # zwei Angler (Nr. 40 zeigt, 41 nickt)
        _dc_ruten(False, (36, 38))
