"""Kapitel 13 'schild' (Ansicht a, Abend). Rollen: weit, stadt, nah, weide wie in der Regie, dazu kuh, tief, filz, gross."""
if ANSICHT == 'a':
    def _S(id, *P):
        fahrt('e3c_schild', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], flicken=2 if '--final' in sys.argv else 0)
    _S('weit', ((5.4, -4.2, 1.5), (-6, 3.1, 2.1), 25), ((4.7, -4.0, 1.45), (-6, 3.0, 2.1), 25))                 # Strasse aus dem Dorf, Turm links, Schild rechts
    _S('stadt', ((6.6, -1.05, 1.5), (-6, 2.8, 2.0), 28), ((5.9, -.95, 1.5), (-6, 2.85, 2.0), 28))               # ueber die Grenze zurueck: Turm mittig, Schild rechts
    _S('nah', ((3.1, -1.25, .76), (2.3, 1.3, 1.38), 30), ((2.75, -1.15, .76), (2.2, 1.3, 1.38), 30))             # tief, Schild links, viel Himmel
    _S('weide', ((1.9, -1.6, 1.4), (3.4, 5, 1.4), 28), ((2.4, -1.45, 1.38), (3.6, 5, 1.4), 28))                  # du links, Kuh rechts hinter dem Zaun
    _S('kuh', ((2.9, 1.5, 1.4), (3.75, 4.75, 1.36), 33), ((3.2, 1.6, 1.4), (3.8, 4.75, 1.36), 33))               # Kuh nah, ueber den Zaun
    _S('tief', ((1.6, -2.55, .62), (1.5, 2, 1.32), 25), ((2.2, -2.5, .62), (2.0, 2, 1.32), 25))                  # tief auf Schritte und Grenze, viel Himmel
    _S('filz', ((2.5, -.65, 1.42), (-1.5, 2.0, 1.45), 28), ((2.2, -.55, 1.42), (-1.5, 2.0, 1.45), 28))           # am Schild, ueber deine Schulter
    _S('gross', ((.5, .3, .76), (3.1, .5, 1.5), 32), ((.75, .32, .76), (3.1, .5, 1.5), 32))                     # die Hoehepunkte: Gesicht vor der freien Weite, nichts lenkt ab
