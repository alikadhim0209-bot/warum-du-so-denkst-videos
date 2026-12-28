"""Teil C: Kapitel 08 schluckauf. Halb elf, Papas Auto steht da. Brandt geht die Schlange ab, am Ende stehen DU, Brandt und Buergermeister um Jule (-.30, 5.2) herum."""
_z8, _br8 = zustand(10.5, auto=True), '#2e9e57'
F.update({
    'c_sl_uhr': ([((-2.5, -2.0, 1.25), (-.1, 7.8, 6.1), 24), ((-2.0, -1.5, 1.3), (.1, 4.0, 2.3), 24)], [(.2, 1.6, 0, 1.8, -90, _br8)] + _r, _z8),       # Turmuhr, dann herunter auf Brandt
    'c_sl_reihe': ([((-2.1, 3.0, 1.5), (.8, 1.9, 1.12), 30), ((-1.9, 1.9, 1.48), (.9, 1.0, 1.14), 30), ((-.55, 1.35, 1.46), (1.45, .55, 1.26), 32)], [(.25, 1.6, 0, 1.8, -90, _br8)] + _r, _z8),  # neben Brandt her, dann nah an die Gesichter
    'c_sl_brandt': ([((-.45, 2.45, 1.45), (.12, .5, 1.34), 34), ((-.32, 2.2, 1.46), (.12, .5, 1.42), 34)], [(.1, .5, 0, 1.8, 90, _br8)], _z8),           # Brandt nah, hinter ihm der Brunnen
    'c_sl_becker': ([((-.95, 6.92, 1.4), (.44, 5.6, 1.2), 32), ((-.72, 6.72, 1.4), (.44, 5.6, 1.24), 32)], _r, _z8),
    'c_sl_welle': ([((2.95, 7.0, 4.2), (-1.3, -1.2, .4), 24), ((2.3, 6.95, 4.35), (-1.5, -1.2, .4), 24)], _r, _z8),                                         # ueber den Koepfen, die Schlange laeuft von uns weg
    'c_sl_du': ([((-.42, 5.2, 1.4), (.03, 6.78, 1.24), 34), ((-.28, 5.4, 1.38), (.03, 6.78, 1.29), 34)], [_du], _z8),                                    # DU nah, Ruecken zur Tuer
    'c_sl_hick': ([((2.95, 5.7, 1.14), (-.3, 5.78, .92), 32), ((2.72, 5.7, 1.12), (-.3, 5.78, .90), 32)], [_du, _bm], _z8),                                   # DU ganz, Jule vorn, Buergermeister hinten
    'c_sl_jule': ([((.15, 7.18, 1.36), (-.32, 5.1, 1.24), 30), ((.08, 6.98, 1.34), (-.30, 5.1, 1.28), 30)], [(-.3, 5.1, 0, 1.56, 90, _G)] + _r, _z8),     # Jule mit der Tuete, aus DUs Richtung
    'c_sl_nein_b': ([((-.38, 5.15, 1.42), (-1.7, 4.62, 1.41), 34), ((-.44, 5.12, 1.42), (-1.7, 4.62, 1.43), 34)], [(-1.7, 4.6, 0, 1.8, 20, _br8)], _z8),
    'c_sl_nein_m': ([((-.50, 4.95, 1.4), (-.98, 6.3, 1.24), 34), ((-.55, 5.10, 1.4), (-.98, 6.3, 1.26), 34)], [_bm], _z8),
})
# Zwischenstuetzen gegen Luecken (gleicher Weg, nur mehr Bilder)
def _dichter(id, n):
    st, pu, z = F[id][:3]; neu = []
    for a, b in zip(st, st[1:]):
        for i in range(n):
            u = i / n; neu.append((tuple(p + (q - p) * u for p, q in zip(a[0], b[0])), tuple(p + (q - p) * u for p, q in zip(a[1], b[1])), a[2] + (b[2] - a[2]) * u))
    F[id] = (neu + [st[-1]], pu, {**z, 'flicken': 6})
_dichter('c_sl_uhr', 4); _dichter('c_sl_reihe', 2); _dichter('c_sl_du', 2)
