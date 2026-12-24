"""Folge 2, Teil B, Kapitel startschuss: seitliche Mitfahrt wie e2b_h1, kuerzer und mit engeren Stuetzen (weniger Luecken)."""
if ANSICHT == 'weg':
    fahrt('e2b_schultor', 'e2b_sta_h1', [dict(pos=(x, -4.3, 1.22), ziel=(x + .35, 0, 1.06), linse=27) for x in (-2.55, -1.55, -.55, .45)], flicken=8 if '--final' in sys.argv else 1)
