"""Kapitel 11 (frage), Ansicht a, alles hinter dem gruenen Tor. f3 = Lotte (Rolle n3): Blick nach Nordwesten, links das Tor, rechts der Baum, dahinter weich die Tribuene.
f4 = DU (Rolle n4): Gegenblick nach Nordosten, Hecke, Daecher, rechts der Turm. f6 = durchs Netz aufs Feld (Rolle n6)."""


def _f(id, *S, **k):
    fahrt(N_, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], flicken=2 if '--final' in sys.argv else 0, **k)


_f('f3', ((53.7, -.9, 1.0), (49.4, 3.2, .98), 29), ((53.5, -.65, .98), (49.3, 3.3, .98), 29))
_f('f4', ((50.4, -1.5, .98), (53.0, 5.2, 1.3), 29), ((50.6, -1.3, .98), (53.1, 5.2, 1.3), 29))
_f('f6', ((53.4, -.9, 1.25), (40, 5.5, 1.35), 30), ((53.0, -.4, 1.25), (40, 5.7, 1.35), 30))
