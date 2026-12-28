"""Kamerafahrten e14_klasse (Folge 14, Kapitel 03 mathe). Eine Ansicht a. Koordinaten siehe sets/e14_klasse.py."""
def _F(id, *S, **k):
    fahrt('e14_klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **k)


_F('b_melden', ((.25, .25, 1.42), (.18, -1.8, 1.1), 27), ((.4, -.2, 1.36), (.3, -1.8, 1.12), 27))                    # von vorn auf DU und Jule
_F('b_hinten', ((1.45, -3.25, 1.85), (-.2, 1.6, 1.12), 25), ((.95, -3.2, 1.8), (-.2, 1.6, 1.12), 25))                 # hinten ueber die Koepfe zur Tafel
_F('b_kreide', ((.35, .75, 1.42), (-.5, 2.5, 1.12), 30), ((.05, .95, 1.4), (-.55, 2.5, 1.12), 30))                    # Brandt am Pult, halbnah
_F('b_umdrehen', ((.62, -2.1, 1.62), (-.15, 1.2, 1.08), 25), ((.35, -2.05, 1.6), (-.15, 1.2, 1.08), 25))              # ueber DUs Schulter in die Klasse
_F('b_wuerfel', ((.55, .62, 1.62), (-.3, 2.2, .98), 31), ((.2, .5, 1.6), (-.3, 2.2, .98), 31))                        # Wuerfel auf dem Pult, Brandt dahinter
_F('b_kippt', ((-1.75, .35, 1.6), (-.2, 2.2, 1.0), 27), ((-1.35, .1, 1.55), (-.2, 2.2, 1.0), 27))                     # dasselbe von links, vorn Koepfe
_F('b_knie', ((-.95, -2.35, 1.38), (.3, -.55, 1.0), 28), ((-.7, -2.45, 1.36), (.3, -.6, 1.0), 28))                    # ueber den Tisch auf Brandt in der Hocke
_F('b_du', ((-.3, -.35, 1.24), (.42, -1.72, 1.08), 31), ((-.12, -.55, 1.2), (.42, -1.72, 1.08), 31))                  # DU nah
_F('b_tisch', ((-.17, -1.72, 1.34), (-.13, -1.08, .705), 33), ((-.10, -1.62, 1.24), (-.10, -1.08, .705), 33))         # von Jules Kopf auf die Tischplatte
_F('b_zwei', ((-.12, -.12, 1.4), (0, -1.6, 1.0), 29), ((.05, -.3, 1.36), (.0, -1.6, 1.02), 29))                       # beide von vorn
_F('b_jule', ((.32, -.42, 1.26), (-.4, -1.7, 1.06), 32), ((.15, -.6, 1.22), (-.4, -1.7, 1.06), 32))                   # Jule nah
