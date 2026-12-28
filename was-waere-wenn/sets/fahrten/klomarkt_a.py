"""Teil A: Kapitel 02 eiche, 12 seil. Seil: Klinke (.40, 7.46, 1.07) -> (2.2, 1) -> (3.2, -8), siehe H.SEIL"""
F.update({
    'e_augen': ([((-.72, 4.75, 1.42), (-.98, 6.3, 1.24), 34), ((-.84, 5.05, 1.42), (-.98, 6.3, 1.30), 26)], [_du, _bm], zustand(9)),                  # Buergermeister, bis auf die Augen
    'e_reihe': ([((-1.6, 2.6, 1.55), (.5, 5.2, 1.2), 34), ((-1.75, 4.5, 1.5), (-.1, 6.6, 1.2), 34)], [_du, _bm] + _r, zustand(9)),                    # an der Schlange entlang nach vorn
    'e_ohr': ([((1.75, 6.55, 1.36), (.02, 7.02, 1.16), 27), ((1.5, 6.62, 1.34), (.04, 7.04, 1.18), 25)], [_du], zustand(9)),                          # Ohr an der Tuer, von rechts
    's_oben': ([((4.3, -10.4, 5.6), (1.7, 1.2, .5), 34), ((3.7, -8.6, 4.8), (1.5, 2.6, .7), 34)], _r, zustand(12, r=1, auto=True)),                   # Seil von oben, die ganze Stadt
    's_hand': ([((-1.7, 3.0, 1.75), (1.35, 4.2, .95), 40), ((-1.5, 3.9, 1.7), (1.25, 4.7, .98), 40)], _r, zustand(12, r=1, auto=True)),                  # am Seil entlang, Haende und Gesichter
    's_riss1': ([((-1.25, 5.0, 1.1), (.12, 7.7, 2.35), 38), ((-1.15, 5.15, 1.1), (.14, 7.7, 2.5), 38)], [], zustand(12, r=1, auto=True)),
    's_riss2': ([((-1.15, 5.15, 1.1), (.14, 7.7, 2.5), 38), ((-1.05, 4.7, 1.1), (.24, 7.8, 3.3), 32)], [], zustand(12, r=2, auto=True)),             # dieselbe Kamera, der Riss ist laenger
    's_schuh': ([((-1.9, 5.6, .42), (-.55, 6.75, .22), 34), ((-1.8, 5.75, .42), (-.52, 6.75, .24), 34)], [], zustand(12, r=2, auto=True)),            # Stein neben dem Schuh
    's_weg': ([((.95, 7.05, 1.42), (-.7, 6.55, 1.3), 34), ((.75, 7.1, 1.42), (-.95, 6.45, 1.42), 34)], _r[:3], zustand(12, r=2, auto=True)),           # DU guckt weg, hinten das Rathaus
    's_schild': ([((-3.2, 3.2, 1.75), (-11.95, .42, 2.95), 34), ((-4.0, 2.9, 1.9), (-11.95, .42, 3.35), 62), ((-4.6, 2.7, 2.0), (-11.95, .42, 3.42), 118)], [], zustand(12, r=2, auto=True)),
    's_halt': ([((-.15, 7.28, 1.62), (-.35, 5.7, 1.18), 40), ((-.22, 7.05, 1.56), (-.35, 5.7, 1.2), 38)], _r, zustand(12, r=2, auto=True)),           # DU von vorn, Arme hoch, dahinter alle
    's_alle': ([((-9.4, 1.2, 3.5), (.6, 2.6, .8), 36), ((-8.6, 1.4, 3.2), (.6, 2.8, .9), 34)], _r, zustand(12, r=2, auto=True)),                       # vom Rathaus aus: alle Koepfe
    's_vorn': ([((1.15, 7.1, 1.55), (-1.4, 5.05, 1.15), 38), ((.95, 6.95, 1.55), (-1.4, 5.05, 1.17), 36)], [_bm], zustand(12, r=2, auto=True)),                # Buergermeister, Becker, Papa
    's_still': ([((.0, 3.2, 1.55), (.05, 7.5, 1.35), 32), ((.02, 4.7, 1.42), (.05, 7.5, 1.3), 30)], [], zustand(12, r=2, auto=True)),                 # auf die Tuer zu, ganz still
})
