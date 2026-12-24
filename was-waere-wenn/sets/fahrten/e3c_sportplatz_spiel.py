"""Kapitel 10 (spiel), Ansicht a. Rollen wie in der ersten Inszenierung: n1 gruenes Tor, n2 Mittelfeld von der Seite (Laufbahn y -.4), n3 Lotte hinter dem gruenen Tor,
n5 rotes Tor, n6 Mittelfeld nah vor Tribuene und Anzeigetafel, n7 laengs ueber die 90 Meter (DU von hinten)."""


def _s(id, *S, **k):
    fahrt(N_, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], flicken=2 if '--final' in sys.argv else 0, **k)


_s('n1', ((39.4, -2.9, 1.25), (45.0, .1, 1.15), 27), ((40.1, -2.6, 1.25), (45.0, .1, 1.15), 27))
_s('n2', ((-.6, -5.6, 1.75), (0, 8, 1.3), 18), ((.6, -5.6, 1.75), (0, 8, 1.3), 18))
_s('n3', ((40.3, 2.3, 1.3), (51.0, 1.1, .85), 33), ((41.8, 2.0, 1.2), (51.0, 1.1, .8), 35))
_s('n5', ((-38.1, -4.5, 1.35), (-44.5, 2.1, 1.2), 27), ((-38.7, -4.1, 1.35), (-44.5, 2.1, 1.2), 27))
_s('n6', ((1.2, 5.0, 1.4), (3.6, 17, 1.75), 27), ((2.2, 5.0, 1.4), (4.6, 17, 1.75), 27))
_s('n7', ((44.3, 1.7, 1.8), (20, -1.4, 1.1), 27), ((44.9, 1.9, 2.0), (20, -1.4, 1.1), 27))
