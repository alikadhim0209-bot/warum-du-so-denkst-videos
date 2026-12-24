import os
"""Folge 5: Kamerafahrten Kueche. Erster Buchstabe = Zustand (t Herbst, a Abend, s Schneemorgen, n Stromausfall, r vor 13 Jahren), Zahl = Kamera. s6o = s6 ohne Lieferwagen."""
_FIN = '--final' in sys.argv
_K = {1: [((-2.2, -2.7, 1.6), (1.0, 1.3, 1.05), 27), ((-1.7, -2.9, 1.6), (1.0, 1.3, 1.05), 27)],                    # Totale von links vorn
      2: [((1.5, -2.5, 1.45), (1.95, .75, .95), 28), ((1.9, -2.6, 1.45), (1.95, .75, .95), 28)],                   # Tisch, alle drei
      3: [((.2, .8, 1.45), (2.2, .98, 1.1), 32)],                                                              # ueber DU auf Papa
      4: [((3.05, 1.75, 1.42), (1.2, .3, 1.08), 32)],                                                          # gegen auf DU
      5: [((.62, 1.35, 1.6), (.34, 2.5, 1.56), 38)],                                                           # Scheibe nah (Babystirn)
      6: [((-1.05, .35, 1.55), (.45, 2.7, 1.32), 30), ((-.85, .2, 1.55), (.45, 2.7, 1.32), 30)],                   # Fenster schraeg
      7: [((.95, 4.9, 1.7), (.35, 2.4, 1.38), 32)],                                                            # von draussen ueber Papas Ruecken
      8: [((.28, 1.75, 1.65), (1.1, 6.6, 1.15), 31)],                                                            # Einfahrt, Papa am Auto
      9: [((-.7, -.9, 1.45), (-2.6, 1.3, 1.2), 31)]}                                                           # Kuehlschrank
for _id in ('t5', 't6', 't7', 't8', 'a1', 'a2', 'a3', 'a4', 'a6', 'a9', 's2', 's3', 's5', 's6', 's7', 's8', 's6o', 'n1', 'n6', 'n9', 'r1', 'r6', 'r5'):
    if _id[0] != ZUSTAND or _id not in sys.argv[sys.argv.index('--fahrt') + 1].split(',') + (['r5', _id] if 'alle' in sys.argv else []):
        continue
    if ZUSTAND == 'r':
        vis(BETT.o + MOB.o, _id != 'r5'); vis(BETT5.o, _id == 'r5')
    vis(VAN.o, _id != 's6o')
    fahrt('e5_kueche', _id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in _K[int(_id[1])]], flicken=int(os.environ.get('FAHRT_FLICKEN', 3)) if _FIN else 0, samples=5 if _FIN else 3)
# Kapitel 05 (regel): a3 und a4 als echte kurze Fahrt, etwa 0,35 m. Erstes Stuetzbild = a3 bzw. a4.
for _id, _z in (('a_e5a3', ((.1, 1.12, 1.5), (2.1, 1.2, 1.18), 32)), ('a_e5a4', ((3.1, 1.4, 1.48), (1.2, .4, 1.17), 32))):
    if ZUSTAND == 'a' and _id in sys.argv[sys.argv.index('--fahrt') + 1].split(','):
        vis(VAN.o, True)
        fahrt('e5_kueche', _id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in _K[int(_id[-1])] + [_z]], flicken=int(os.environ.get('FAHRT_FLICKEN', 3)) if _FIN else 0, samples=5 if _FIN else 3)
