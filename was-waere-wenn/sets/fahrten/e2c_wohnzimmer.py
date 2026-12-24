"""Teil C: Fahrten im Wohnzimmer (Ansicht a)."""
if ANSICHT == 'a':
    fahrt('wohnzimmer', 'e2c_hew1', [dict(pos=(-.3, -.75, 1.22), ziel=(-1.6, 1.62, .98), linse=31), dict(pos=(-.42, -.55, 1.2), ziel=(-1.62, 1.62, .98), linse=31)], flicken=2 if '--final' in sys.argv else 0)   # Mama schlaeft auf dem Sofa
