"""Fahrten auf dem Marktplatz von Obernicken. Name = Zustand der Kulisse + Blick (z. B. a_turm). Zustaende: siehe sets/obernicken.py."""
_F = '--final' in sys.argv
_i = sys.argv.index('--fahrt') + 1      # Blicke duerfen mit oder ohne Zustand genannt werden (volk = a_volk)
sys.argv[_i] = ','.join(q if q == 'alle' or q.startswith(ANSICHT + '_') else ANSICHT + '_' + q for q in sys.argv[_i].split(','))
_N, _S, _O, _W = -34, 146, -70, 60      # Sonne je Blickrichtung (immer schraeg von hinten)
_K = {   # Blick: (Sonne, Stuetzen (pos, ziel, linse) ..., Zustaende)
    'turm':  (_N, 'aebfcd', ((-3.0, -4.6, 1.3), (.3, 8, 5.0), 23), ((-1.9, -4.0, 1.35), (.3, 8, 5.0), 23)),          # Totale mit Turm
    'tief':  (_N, 'efc', ((.2, 1.2, .9), (2.2, 7.6, 1.35), 29), ((.55, 1.5, .88), (2.2, 7.6, 1.32), 29)),               # Lotte am Boden
    'hoch':  (_N, 'aefcd', ((1.9, 2.6, .9), (.1, 8, 7.6), 21), ((1.0, 2.4, .9), (.1, 8, 7.8), 21)),                    # tief, steil zum Turm
    'rede':  (_N, 'aed', ((-3.9, 1.6, 1.5), (-.8, 8, 1.9), 28), ((-3.1, 1.3, 1.5), (-.8, 8, 1.9), 28)),                 # Mama am Pult
    'redn':  (_N, 'aecd', ((-2.9, 3.5, 1.45), (-.35, 8, 1.65), 28), ((-2.4, 3.3, 1.45), (-.35, 8, 1.65), 28)),            # Pult nah
    'tafel': (_N, 'afd', ((1.6, 3.4, 5.9), (.0, 8, 6.3), 30), ((.9, 3.7, 6.2), (.0, 8, 6.35), 30)),
    'volk':  (_S, 'abcdef', ((-.6, 7.0, 1.95), (-.6, -8, 1.0), 24), ((.4, 6.9, 1.8), (-.6, -8, 1.0), 24)),               # vom Turm auf den Platz
    'zoo':   (_S, 'a', ((-5.4, -4.6, 1.45), (-8.4, -10, 1.45), 28), ((-6.2, -4.8, 1.45), (-8.5, -10, 1.45), 28)),
    'zoot':  (_S, 'a', ((-6.0, -5.0, .95), (-8.4, -10, 1.15), 29), ((-6.15, -5.35, .93), (-8.4, -10, 1.12), 29)),       # tief: Lotte
    'zoon':  (_N, 'a', ((-9.3, -9.1, 1.5), (-1.6, 8, 2.9), 27), ((-8.5, -9.3, 1.45), (-1.6, 8, 2.9), 27)),              # Gegenseite, Turm hinten
    'cafe':  (_O, 'ab', ((4.9, -5.6, 1.35), (9.6, -2.4, 1.25), 28), ((5.4, -5.1, 1.35), (9.6, -2.4, 1.25), 28)),
    'cafen': (_N, 'ab', ((10.4, -5.4, 1.5), (4.4, 2.6, 1.5), 27), ((9.9, -5.7, 1.45), (4.4, 2.6, 1.5), 27)),            # am Tisch, Blick zum Turm
    'tuer':  (_N, 'abefc', ((3.7, 3.6, 1.5), (5.9, 8.2, 1.9), 27), ((4.5, 3.4, 1.5), (5.9, 8.2, 1.9), 27)),              # Haustuer von DU
    'rat':   (_W, 'aecf', ((-6.4, 1.4, 1.7), (-12, -1.6, 3.4), 27), ((-6.8, .9, 1.7), (-12, -1.6, 3.4), 27)),
    'vogel': (_N, 'aebfc', ((9.6, -8.6, 9.4), (-.6, 3.0, .4), 23), ((8.4, -9.0, 8.8), (-.6, 3.0, .6), 23)),
    'glocke': (_N, 'af', ((2.4, 1.6, 12.4), (.0, 9, 13.6), 34), ((1.4, 1.4, 12.8), (.0, 9, 13.7), 34)),
    'back':  (_O, 'a', ((6.6, 1.4, 1.45), (12, 5.4, 1.5), 27), ((7.0, 2.2, 1.45), (12, 5.4, 1.5), 27)),
    'rinne': (_N, 'afd', ((2.3, 4.8, 10.5), (.3, 7.6, 11.0), 36), ((1.7, 4.7, 10.7), (.35, 7.6, 11.0), 36)),
    'gang':  (_N, 'aec', ((-4.4, -3.4, 1.35), (-3.4, 7, 1.7), 27), ((-2.0, -3.5, 1.35), (-1.0, 7, 1.7), 27), ((.6, -3.4, 1.35), (1.6, 7, 1.7), 27)),   # mitgehen nach rechts
    'spalt': (_W, 'f', ((8.4, 6.9, 1.7), (1.6, 6.9, 4.3), 24)),                                                       # Blick aus dem Fensterladen
    'lotte': (_N, 'f', ((3.3, 2.2, .75), (1.4, 7.6, 4.3), 21), ((2.6, 2.0, .8), (1.4, 7.6, 4.4), 21)),                 # von unten zur haengenden Lotte
    'luft':  (_N, 'fd', ((3.7, 3.7, 5.0), (1.5, 7.7, 5.4), 29), ((3.2, 3.5, 5.2), (1.5, 7.7, 5.45), 29)),               # neben Lotte in 5 m Hoehe
    'nah':   (_N, 'fd', ((2.75, 4.2, 5.75), (1.55, 7.3, 5.6), 32)),                                                    # Gesichter oben (steht)
    'nahl':  (_N, 'fd', ((.35, 4.0, 5.72), (1.6, 7.4, 5.6), 32)),                                                   # dito von links (steht)
    'wort':  (_N, 'd', ((.75, 5.9, 6.05), (.08, 7.95, 5.42), 46)),                                                      # das letzte Wort, frei (steht; Blumen kommen als 2D davor)
    'runter': (_S, 'fc', ((1.0, 7.7, 8.2), (3.4, 2.6, 0), 23), ((1.5, 7.7, 8.0), (3.4, 2.6, 0), 23)),                 # an Lotte vorbei nach unten
    'kasten': (_N, 'fd', ((2.3, 6.5, 6.35), (.1, 7.95, 5.6), 30), ((1.9, 6.6, 6.5), (.05, 7.95, 5.62), 30)),            # hinter die Geranien
    'hin':   (_N, 'fd', ((1.35, 7.3, 6.75), (-.1, 7.95, 5.45), 27), ((1.05, 7.25, 6.85), (-.12, 7.95, 5.42), 27)),       # von oben hinter den Kasten
    'boden': (_N, 'efcd', ((-1.0, .6, 1.3), (1.6, 7.6, 1.7), 27), ((-.2, .3, 1.3), (1.7, 7.6, 1.7), 27)),               # Halbtotale am Seil
    'bad':   (_N, 'cd', ((5.6, 3.4, 3.7), (3.7, 8.7, 4.8), 30), ((5.1, 3.2, 4.0), (3.7, 8.7, 4.85), 30)),
    'final': (_N, 'cf', ((-2.4, -3.0, 1.2), (.9, 8, 4.4), 22), ((-1.2, -3.4, 1.2), (.9, 8, 4.6), 22)),
    'e3b_tischturm': (_N, 'b', ((9.9, -7.9, 1.0), (4.6, 1.6, 4.1), 20), ((9.6, -7.7, 1.0), (4.5, 1.6, 4.2), 20)),   # Teil B, Kapitel 08: Tisch drei und Glocke in einem Bild
}
for _id, _w in _K.items():
    if ANSICHT in _w[1]:
        sonne(64 if _w[0] == _S else 46, _w[0])
        fahrt('obernicken', ANSICHT + '_' + _id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in _w[2:]], flicken=1 if _F else 0, samples=4 if _F else 3)
