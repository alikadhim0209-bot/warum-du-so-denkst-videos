import os
"""Folge 5: Kamerafahrten Hallenbad. Erster Buchstabe = Zustand (v voll, l leer, w Schlauch, g Eis), siehe sets/e5_hallenbad.py."""
_FIN = '--final' in sys.argv


def L(id, *P, **k):
    if id[0] == ZUSTAND:
        fahrt('e5_hallenbad', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 3)) if _FIN else 0, 'samples': 5 if _FIN else 3, **k})


for _z in 'vg':
    L(_z + '1', ((1.3, 5.6, 1.3), (-.1, -1.6, 1.15), 29), ((.7, 4.6, 1.35), (-.1, -1.6, 1.15), 29))                  # Totale vom Wasser: Block, Klasse dahinter
L('v2', ((-4.6, -2.7, 1.55), (.1, -.5, 1.35), 30), ((-4.0, -2.8, 1.5), (.1, -.5, 1.35), 30))                        # Block im Profil
L('v3', ((-1.5, 1.2, 1.75), (0, -.45, 1.85), 35))                                                                 # DU nah auf dem Block
for _z in 'vl':
    L(_z + '4', ((-.35, -2.2, 1.45), (-1.9, -.7, 1.55), 34))                                                      # Brandt nah
for _z in 'vlg':
    L(_z + '6', ((1.0, -2.9, 2.4), (0, 5.5, -.3), 27), ((.8, -2.6, 2.5), (0, 5.5, -.3), 27))                        # von hinten laengs uebers Becken
L('l5', ((-3.4, -2.2, 1.4), (.2, -6.2, 1.1), 28), ((-3.0, -2.1, 1.4), (.2, -6.2, 1.1), 28))                         # Klasse halbnah
L('l7', ((-3.1, 1.6, -1.35), (.9, 8.5, -.9), 26))                                                                # Beckengrund
L('l8', ((2.9, -4.6, 1.5), (3.9, -1.8, 1.15), 30), ((3.3, -4.5, 1.45), (3.9, -1.8, 1.15), 30))                      # Automat, Papa und DU
L('l9', ((3.2, -2.9, 1.35), (4.2, -1.7, 1.15), 38))                                                              # Haende nah
L('w1', ((-2.4, -1.3, 1.7), (1.2, 3.6, -.6), 28))                                                                # Schlauch im leeren Becken
L('g2', ((-2.1, -1.2, .6), (-.75, .15, 0), 34))                                                                    # Finger am Rand
L('g3', ((-2.3, 3.2, .95), (1.0, 6.0, .65), 30), ((-2.0, 3.0, .95), (1.0, 6.0, .65), 30))                          # Brandt im Eis
L('g4', ((-.7, 7.9, 1.05), (1.6, 5.5, .95), 31))                                                                 # gegen auf Jule
