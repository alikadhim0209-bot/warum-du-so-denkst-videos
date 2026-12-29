"""Kamerafahrten e14_klasse (Folge 14, Kapitel 03 mathe). Eine Ansicht a. Koordinaten siehe sets/e14_klasse.py."""
def _F(id, *S, **k):
    fahrt("e14_klasse", id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{"flicken": 4 if "--final" in __import__("sys").argv else 0, **k})


_F('b_melden', ((.22, .42, 1.42), (.12, -1.8, 1.1), 27), ((.34, .1, 1.38), (.2, -1.8, 1.1), 27))                      # von vorn auf DU und Jule
_F('b_hinten', ((1.5, -3.3, 2.4), (-.35, 1.6, 1.02), 25), ((1.05, -3.25, 2.34), (-.35, 1.6, 1.02), 25))                # hinten ueber die Koepfe zur Tafel
_F('b_kreide', ((.3, .3, 1.6), (-.5, 2.5, 1.19), 27), ((.0, .5, 1.58), (-.52, 2.5, 1.19), 27))                          # Brandt am Pult, halbnah
_F('b_alle', ((.5, -2.25, 1.74), (-.06, 1.2, 1.0), 23), ((.32, -1.95, 1.68), (-.06, 1.2, 1.0), 23))                         # DUs Blick in die Klasse, alle drehen sich um
_F('b_wuerfel', ((.42, .3, 1.76), (-.28, 2.2, 1.22), 26), ((.12, .4, 1.72), (-.33, 2.2, 1.2), 26))                      # Wuerfel auf dem Pult, Brandt dahinter
_F('b_block', ((.38, 1.0, 1.6), (-.3, 2.14, 1.06), 28), ((.08, .92, 1.58), (-.32, 2.14, 1.06), 28))                     # Wuerfel gross, von schraeg oben
_F('b_kippt', ((-.2, .42, 1.2), (-.28, 2.2, 1.14), 25), ((.05, .52, 1.18), (-.26, 2.2, 1.14), 25))                      # von unten am Stapel hoch
_F('b_knie', ((1.35, -2.4, 1.5), (.2, -.5, 1.0), 26), ((1.2, -2.5, 1.48), (.2, -.55, 1.0), 26))                         # ueber DUs Schulter auf Brandt in der Hocke
_F('b_du', ((.86, -.1, 1.3), (.5, -1.72, 1.16), 33), ((.74, -.22, 1.28), (.48, -1.72, 1.16), 33))                      # DU nah
_F('b_ernst', ((.62, -1.85, 1.2), (.26, -.42, 1.1), 30), ((.52, -1.7, 1.19), (.26, -.42, 1.12), 30))                    # DUs Blick auf Brandt in der Hocke
_F('b_tisch', ((-.17, -1.78, 1.36), (-.16, -1.1, .705), 32), ((-.12, -1.68, 1.28), (-.14, -1.12, .705), 32))           # von Jules Kopf auf die Tischplatte
_F('b_tischhand', ((-.17, -1.78, 1.36), (-.16, -1.212, .705), 29.5), ((-.12, -1.68, 1.28), (-.14, -1.222, .705), 29.5))  # wie b_tisch, tiefer: die flache Hand bleibt ueber den Untertiteln
_F('b_schulter', ((.26, -1.72, 1.42), (-.17, -1.12, .705), 32), ((.18, -1.68, 1.36), (-.16, -1.12, .705), 32))                # von DUs Platz schraeg auf die Zahlen
_F('b_zwei', ((-.12, .22, 1.42), (.0, -1.6, .99), 28), ((.06, .04, 1.38), (.0, -1.6, 1.0), 28))                         # beide von vorn
_F('b_jule', ((-.86, .1, 1.32), (-.46, -1.72, 1.1), 31), ((-.74, -.04, 1.3), (-.44, -1.72, 1.12), 31))                   # Jule nah
# Folge 17, Teil F, 02 igel: Lehrer tastet im Nebel an der Wand rechts neben der Tafel entlang, vorn Koepfe in den Baenken
_F('e17_nebel', ((-1.9, -2.7, 1.62), (.6, 2.6, 1.3), 25), ((-1.0, -1.7, 1.5), (1.0, 2.8, 1.36), 25))
_F('e17_du', ((.95, -.1, 1.28), (.42, -1.72, 1.12), 31), ((.72, -.4, 1.24), (.42, -1.72, 1.14), 31))
