"""Teil C: Kapitel 07 elefant. DU an der Tuer (.05, 6.78), Jule mit Heft (.95, 5.95). Uhr 10:12, Auto steht da."""
_z07 = zustand(10.2, auto=True)
F.update({
    'c_el_tuer': ([((1.50, 6.24, 1.38), (.02, 6.74, 1.13), 27), ((1.30, 6.30, 1.36), (.02, 6.74, 1.16), 27)], [_du, _bm], _z07),                       # DU nah, dahinter Buergermeister, Papa, Schlange
    'c_el_jule': ([((.16, 7.18, 1.48), (.95, 5.95, 1.04), 26), ((.24, 7.06, 1.45), (.95, 5.95, 1.07), 26)], _r, _z07),                                 # Jule mit Heft, dahinter die Schlange
    'c_el_heft': ([((.76, 5.754, 1.51), (.34, 6.334, .55), 28), ((1.08, 5.986, 1.51), (.66, 6.566, .55), 28)], [], _z07),                              # Jules Blick nach unten aufs Heft (Heft malt _teil_c.js, Ebene siehe dort)
    'c_el_zwei': ([((-1.06, 4.66, 1.42), (.70, 6.24, 1.06), 30), ((-.80, 4.60, 1.40), (.70, 6.22, 1.08), 30)], [_du, _bm], _z07),                          # beide ueber dem Heft, dahinter Frau Becker und Wartende
    'c_el_uhr': ([((-.55, 2.6, 1.25), (.02, 6.7, 1.45), 30), ((-.52, 2.65, 1.25), (.02, 7.2, 4.0), 30), ((-.49, 2.7, 1.25), (.0, 7.6, 6.9), 34), ((-.42, 2.8, 1.25), (.0, 7.79, 9.05), 44)], [_du, _bm], {**zustand(10.2, auto=True, stuhl=False), 'flicken': 9}),   # hinter DU, dann den Turm hinauf
    'c_el_rechnet': ([((.42, 7.08, 1.98), (.02, 6.12, 1.28), 31), ((.30, 6.98, 1.86), (.02, 6.12, 1.30), 31)], _r, _z07),                              # von oben auf DUs Gesicht
    'c_el_trocken': ([((-.12, 6.44, 1.32), (.95, 5.95, 1.11), 26), ((.06, 6.36, 1.33), (.95, 5.95, 1.15), 26)], _r, _z07),                             # Jule nah, hinten Kiosk und Auto
})
