import os
"""Folge 5: Kamerafahrten Sommergarten (g1 bis g6). g3 steht und ist das Faltprofil: Achse y -.7 quer zum Bild."""
_FIN = '--final' in sys.argv


def L(id, *P, **k):
    fahrt('e5_garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 3)) if _FIN else 0, 'samples': 5 if _FIN else 3, **k})


L('g1', ((2.9, -4.9, 1.7), (-.3, .5, 1.15), 28), ((2.2, -5.1, 1.65), (-.3, .5, 1.15), 28))        # Totale, Rauchsaeule, Leine
L('g2', ((.6, -2.7, 1.45), (-1.2, 0, 1.15), 31), ((.3, -2.8, 1.45), (-1.2, 0, 1.15), 31))          # Grill
L('g3', ((.4, -4.6, 1.35), (.4, -.7, 1.05), 30))                                                # Faltprofil (steht)
L('g4', ((2.0, -1.75, 1.5), (-.35, -.6, 1.2), 32))                                              # ueber DU auf Papa
L('g5', ((-1.35, .75, 1.5), (1.0, -1.0, 1.15), 31))                                             # Gegenrichtung, ueber Papa auf DU
L('g6', ((-1.0, -3.0, 1.4), (.4, -.7, 1.15), 36))                                               # Paar nah
