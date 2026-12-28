import os
"""Folge 5: Kamerafahrten Haeuser im Schnee. Erster Buchstabe = Zustand (t DU am Schneetag, j Jule, n Stromausfall). n2o = n2 ohne den schwarzen Weg."""
_FIN = '--final' in sys.argv


def L(id, *P, **k):
    if id[0] == ZUSTAND:
        fahrt('e5_schneehaus', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 3)) if _FIN else 0, 'samples': 5 if _FIN else 3, **k})


L('t1', ((-.9, -9.6, 1.5), (-.4, -4.9, 1.05), 29), ((-.4, -9.6, 1.5), (-.4, -4.9, 1.05), 29))       # Schneeballachse quer
L('t2', ((-3.9, -5.9, 1.5), (.6, -4.95, 1.1), 32))                                                # ueber Jule auf DU
L('t3', ((3.1, -5.9, 1.5), (-1.4, -4.95, 1.1), 32))                                               # ueber DU auf Jule
L('j1', ((-.2, -14.5, 2.2), (-.2, -2.7, 2.7), 30))                                                # Fassade, elf Fenster (steht)
L('j2', ((2.9, -6.6, .95), (1.2, -3.8, .75), 32), ((2.6, -6.7, .95), (1.2, -3.8, .75), 32))         # Jule auf der Stufe
L('j3', ((-1.3, -6.3, 1.45), (1.35, -3.7, .95), 32))                                              # ueber DU auf Jule
L('j4', ((2.9, -3.6, 1.5), (-.3, -4.65, 1.1), 32))                                                # ueber Jule auf DU
L('j_e5a', ((-.98, -4.9, 1.62), (-.44, -2.79, 1.52), 33), ((-.86, -4.62, 1.6), (-.44, -2.79, 1.52), 33))       # 03 fenster: ein Fenster nah, Hamster innen (nur dieses Kapitel)
L('n1', ((6.5, -14.0, 6.5), (-1.0, 0, 1.6), 27), ((6.0, -13.5, 6.3), (-1.0, 0, 1.6), 27))           # schwarze Stadt
if ZUSTAND == 'n':
    L('n2o', ((3.6, -8.8, 1.2), (1.2, -3.6, 1.0), 28))                                            # Schnee unberuehrt
    BODEN0.hide_render = True
    for _o in WEGO + [BODEN1]:
        _o.hide_render = False
    L('n2', ((3.6, -8.8, 1.2), (1.2, -3.6, 1.0), 28))                                             # DU rennt vorbei, der Weg bleibt (steht)
