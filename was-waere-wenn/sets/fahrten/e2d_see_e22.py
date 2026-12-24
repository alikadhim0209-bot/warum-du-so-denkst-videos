"""Eigene Fahrten Kap. 22 auswerfen (e22*). leer: Rufen, Quast, Haken, Schwanjagd; m3: Blick hinaus; m1: Schuh; m4: Irmi watet."""
if ANSICHT == 'leer':
    E('e22a', ((-1.0, 5.7, 1.3), (0, 9, 1.22), 33), ((-.8, 6.3, 1.36), (0, 9, 1.27), 33))              # Irmi ueber die Stuhllehne, Blick zum Ufer
    E('e22e', ((3.4, 44, 2.3), (.8, 14, .6), 28), ((3.0, 38, 2.25), (.7, 10, .6), 28), ((2.6, 31, 2.2), (.6, 8, .6), 28), ((2.2, 25, 2.1), (.5, 5, .6), 28))   # Jagd hinter dem Schwan her
    E('e22f', ((13, 46, 2.0), (0, 45, .9), 30), ((13, 44.5, 2.0), (0, 41, .9), 30))                    # Schwan jagt quer durchs Bild
    E('e22h', ((-2.6, 13.5, 1.1), (3, -1, 1.3), 27), ((-2.2, 13.0, 1.1), (3, -1, 1.5), 27))            # vom Wasser: Reihe holt aus
    E('e22b', ((-.42, 7.3, 1.45), (0, 9, 1.33), 35))                                                   # Irmi Gesicht gross
    E('e22c', ((4.15, 4.9, 1.3), (4.35, 1.0, .86), 40), ((4.3, 4.5, 1.25), (4.35, 1.0, .88), 40))      # zwei Angler nebeneinander
    E('e22i', ((1.15, 12.1, 1.35), (0, 8.7, 1.0), 34), ((1.0, 11.75, 1.33), (0, 8.7, 1.03), 34))       # Irmi steht auf, ganz im Bild
    E('e22j', ((-.4, 1.1, 1.5), (-1.45, -1.7, 1.38), 32), ((-.55, .8, 1.5), (-1.45, -1.7, 1.42), 32))  # Quast halbnah mit Hut
    E('e22k', ((-.95, .15, 1.72), (-1.5, -1.7, 1.64), 34))                                             # Quast Gesicht mit Hut
    E('e22n', ((-.7, .5, 1.35), (-1.5, -1.7, 1.68), 31), ((-.78, .3, 1.35), (-1.5, -1.7, 1.7), 31))    # Quast, viel Luft ueber dem Hut
    E('e22m', ((3.5, 1.2, 1.45), (4.0, -3.2, 1.12), 33))                                               # Mama und Pelin
    E('e22o', ((3.1, 9.3, 1.3), (0, 8.75, 1.1), 32))                                                   # Irmi im Profil, Ufer links
elif ANSICHT == 'm3':
    E('e22g', ((-1.7, 3.2, 1.75), (2.75, 88, .75), 165))                                               # Quasts Blick: der Schwan weit draussen
elif ANSICHT == 'm1':
    B('e22s', ((.75, 1.15, 1.35), (-.1, .32, .1), 34), ((.6, 1.0, 1.15), (-.1, .32, .1), 34))          # Loch im Boden, Schuh
elif ANSICHT == 'm4':
    B('e22w', ((-.2, 2.9, 1.35), (6.0, 1.1, .85), 30), ((.2, 2.7, 1.3), (6.0, 1.1, .85), 30))          # Irmi watet heran, Steg hinten
    B('e22x', ((1.0, 4.0, 2.25), (-1.1, .4, 1.9), 34))                                                  # DU und Irmi nah, Platz nach oben
    B('e22y', ((1.0, 4.0, 2.25), (-1.1, .4, 2.02), 31.5))                                                  # DU und Irmi nah, Platz nach oben
