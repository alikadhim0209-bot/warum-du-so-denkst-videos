"""Teil C: Kapitel 10 fremder, 11:10 Uhr, Riss r=1. Seil: Klinke (.40, 7.46, 1.07), Gasse siehe H.SEIL"""
_z = zustand(11, r=1, auto=True)
F.update({
    'c_fr_becker': ([((.84, 6.98, 1.46), (-.24, 4.7, 1.20), 30), ((.64, 6.90, 1.46), (-.44, 4.7, 1.22), 30)], [_bm] + _r, _z),            # Becker vorn, dahinter die Reihe
    'c_fr_bgm': ([((.10, 7.02, 1.46), (-.75, 5.80, 1.12), 22), ((-.10, 6.92, 1.44), (-.92, 6.22, 1.36), 28)], [_bm], {**_z, 'flicken': 9}),                 # Buergermeister von der Tuer aus, links die Leute, bis nah
    'c_fr_weg': ([((2.75, 5.80, 1.58), (-1.0, 5.80, .62), 27), ((2.40, 5.84, 1.54), (-1.0, 5.86, .66), 27)], [_du, _bm], _z),           # DU rechts, Buergermeister, links die Menge
    'c_fr_gasse': ([((-.80, 6.80, 1.55), (1.1, 4.2, 1.02), 30), ((-.62, 6.60, 1.50), (1.12, 4.1, 1.05), 30)], [_bm] + _r, {**_z, 'flicken': 9}),            # die Gasse hinunter, spaeter liegt hier das Seil
    'c_fr_knoten': ([((-.70, 5.95, 1.42), (.50, 7.4, .98), 23), ((-.52, 6.18, 1.36), (.50, 7.4, 1.0), 24)], [], {**_z, 'flicken': 9}),                     # Klinke
    'c_fr_dicht': ([((1.62, 6.10, 1.28), (.04, 6.92, 1.14), 27), ((1.42, 6.22, 1.28), (.04, 6.94, 1.18), 27)], [_du, _bm], {**_z, 'flicken': 9}),           # DU dicht an der Tuer
    'c_fr_hoch': ([((-.75, 4.95, 1.50), (.12, 7.6, 1.85), 25), ((-.55, 5.10, 2.05), (.18, 7.75, 2.40), 27), ((-.32, 5.35, 2.60), (.25, 7.9, 3.02), 30), ((-.10, 5.60, 3.00), (.28, 7.97, 3.38), 33)], [_du], {**_z, 'flicken': 9}),   # hinter DU hoch, dann den Riss hinauf
    'c_fr_frueh': ([((-.10, 5.60, 3.00), (.28, 7.97, 3.38), 33), ((-.02, 5.78, 3.06), (.28, 7.97, 3.40), 33)], [], zustand(11, r=0, auto=True)),   # dieselbe Kamera, Riss von heute frueh
})
