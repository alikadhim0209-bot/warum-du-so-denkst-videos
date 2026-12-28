"""Teil B, Kapitel 03 brunnen: Kennungen b_br... Alle 9 Uhr. b_br_leer und b_br_keiner halten Lores Stuhl (1.62, 7.3) aus dem Bild."""
F.update({
    'b_br_maul': ([((-.80, -4.05, 1.44), (.02, -3.06, 1.28), 34), ((-.83, -4.20, 1.62), (.04, -3.09, 1.13), 30.5), ((-.86, -4.36, 1.80), (.06, -3.12, .98), 27)], [], zustand(9)),                    # Fischmaul ganz nah, dahinter abgewandte Koepfe
    'b_br_rund': ([((3.1, -9.6, 5.7), (-.35, -2.4, .25), 42), ((2.4, -9.3, 5.45), (-.35, -2.4, .25), 38)], _r, zustand(9)),                                 # Brunnen in der Mitte, die Schlange drum herum
    'b_br_ruf': ([((.06, 4.45, 1.42), (.06, 6.7, 1.20), 35), ((.06, 4.85, 1.42), (.04, 6.7, 1.24), 35)], [_du, _bm], zustand(9)),                   # DU ruft in die Schlange
    'b_br_hahn': ([((.42, 4.72, 1.42), (-.50, 6.5, 1.24), 30), ((.36, 4.86, 1.42), (-.54, 6.5, 1.25), 30)], [_du, _bm], zustand(9)),                # DU, Buergermeister, dazwischen die Tuer
    'b_br_blick': ([((-.62, 4.85, 1.42), (-.95, 6.4, 1.32), 36), ((-.60, 4.90, 1.42), (-.42, 7.5, 1.40), 33)], [_bm], zustand(9)),                   # seine Augen, dann mit dem Blick zur Tuer
    'b_br_knie': ([((-.55, 5.1, .70), (.05, 6.6, .48), 36), ((-.48, 5.2, .95), (.05, 6.6, .86), 36)], [_du], zustand(9)),
    'b_br_zu': ([((-.42, 7.4, 1.42), (.02, 6.4, 1.22), 29), ((-.32, 7.3, 1.40), (.02, 6.4, 1.24), 30)], [_du], zustand(9)),                           # Augen zu, hinten plaetschert es
    'b_br_luft': ([((2.62, 7.45, 1.12), (-.30, 5.40, 1.72), 28), ((2.48, 7.38, 1.12), (-.38, 5.42, 1.74), 28)], [_du, _bm], zustand(9)),                 # Platz fuer Kreidezahlen links oben
    'b_br_turm': ([((-2.7, -6.6, 1.55), (.3, 8, 5.0), 24), ((-2.5, -6.0, 1.65), (.3, 8, 5.2), 24)], [], zustand(9)),                                  # Brunnen, Leute, Turmuhr
    'b_br_plan': ([((1.74, 5.50, 1.56), (1.36, 7.93, 1.64), 34), ((1.62, 5.95, 1.58), (1.38, 7.93, 1.68), 36)], [], zustand(9)),
    'b_br_finger': ([((1.42, 6.05, 1.74), (1.235, 7.93, 1.900), 80), ((1.38, 6.12, 1.75), (1.215, 7.93, 1.900), 84)], [], zustand(9)),
    'b_br_leer': ([((1.15, 5.70, 1.52), (-.12, 7.10, .52), 29), ((1.00, 5.85, 1.46), (-.10, 7.10, .50), 29)], [], zustand(9)),                            # die Schwelle, wo sonst jemand steht
    'b_br_tuer': ([((-.72, 6.02, 1.34), (-.04, 7.55, 1.42), 33), ((-.63, 6.14, 1.32), (-.02, 7.55, 1.36), 33)], [], zustand(9)),                         # Klinke und rotes Schild
    'b_br_keiner': ([((-.38, 3.55, 1.68), (-.42, 7.2, .80), 39), ((-.38, 3.70, 1.64), (-.42, 7.2, .79), 39)], [_du, _bm], zustand(9)),              # alle sehen auf den leeren Platz
})
