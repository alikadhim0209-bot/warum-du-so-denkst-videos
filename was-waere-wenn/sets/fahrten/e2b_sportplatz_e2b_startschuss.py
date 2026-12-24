"""Folge 2, Teil B, Kapitel startschuss: hohe stille Totale 'In acht Richtungen' (p1), acht Laeufer hinter DU (p2)."""
if ANSICHT == 'tag':
    fahrt('e2b_sportplatz', 'e2b_sta_p1', [dict(pos=(3.6, -11.6, 9.4), ziel=(.35, 5.0, 0), linse=28), dict(pos=(3.4, -12.4, 9.9), ziel=(.35, 5.0, 0), linse=28)], flicken=2 if '--final' in sys.argv else 0, exposure=0)
    fahrt('e2b_sportplatz', 'e2b_sta_p2', [dict(pos=(-7.9, 4.75, 3.7), ziel=(2.0, 4.35, .75), linse=28), dict(pos=(-7.4, 4.75, 3.55), ziel=(2.0, 4.35, .75), linse=28)], flicken=2 if '--final' in sys.argv else 0, exposure=0)
    # wie e2b_s1, mit mehr Flicken
    fahrt('e2b_sportplatz', 'e2b_sta_s1', [dict(pos=(3.9, -2.5, .62), ziel=(-.7, 3.7, .92), linse=28), dict(pos=(3.2, -2.1, .7), ziel=(-.8, 3.7, .95), linse=28)], flicken=5 if '--final' in sys.argv else 0, exposure=0)
