"""Kamerafahrten Festplatz, Erntefest bei Nacht (Folge 12, Teil C; Teil D nutzt sie in Kapitel 25).
  python3 sets/festplatz.py --fahrt a_du,a_jule --view a [--final]      Im Shot: S(1, 'festplatz_a', { fahrt: 'festplatz_a_du' }, k => ...)
Buehne z 1.0, x -5..5, y 0..6. Baenke je 4,6 m um x -3.3 und 3.3, Reihe i bei y -3.6 - 1.15 i, Sitz z .46. Gang |x| < .9. Kopf eines Sitzenden z 1.1 bis 1.5.
GEPLANTE STANDORTE (x, y, z)
  DU auf dem Hocker (0, 1.7, 1), JULE mit Mikrofon (-1.2, 1.3, 1), MAEDCHEN (1.25, -3.6) = innerster Platz rechts vorn (von der Buehne aus links im Bild)
  Kapitel 25: MAMA sitzt oder steht (-1.35, -3.5), JULE daneben im Gang (-.5, -2.9); Jule vor der Buehne (-1.2, -1.5)
  Wurstbude: PAPA (-7.7, -7.4), BECKER (-7.55, -5.9), beide auf einer Linie quer zur Kamera; Theke der Bude x -8.6, y -9 bis -6
  Maehdrescher parkt bei (-15.5, 2), Front zum Mais (+y), Leiter rechts neben dem linken Vorderrad
a_ schaut zur Buehne, b_ von der Buehne ins Publikum, c_ zur Seite auf die Buden."""


def F(id, *S, **k):
    fahrt('festplatz', id, [{'pos': p, 'ziel': z, 'linse': l} for p, z, l in S], **k)


if ANSICHT == 'a':
    F('a_kran', ((0, -14.4, 3.75), (0, 2, 3.0), 25), ((.05, -12.2, 2.9), (0, 2, 2.6), 25), ((.1, -9.8, 2.25), (0, 1.8, 2.35), 26))                     # unter den Lichterketten durch den Gang herunter
    F('a_saal', ((1.3, -8.6, 2.2), (0, 2, 2.35), 27), ((.4, -7.0, 2.05), (0, 1.8, 2.3), 27))                                                     # ueber die Koepfe
    F('a_zwei', ((-1.7, -3.2, 2.25), (-.55, 1.6, 2.4), 28), ((-1.0, -2.5, 2.2), (-.55, 1.6, 2.4), 28))                                           # DU und Jule
    F('a_du', ((-1.0, -1.7, 2.15), (0, 1.7, 2.35), 30), ((-.6, -1.0, 2.15), (0, 1.7, 2.35), 30))                                                 # DU auf dem Hocker, Platz ueber dem Kopf
    F('a_dunah', ((-.45, -.35, 2.15), (.02, 1.7, 2.2), 34), ((-.2, .05, 2.15), (.02, 1.7, 2.2), 34))
    F('a_jule', ((-.2, -1.5, 2.25), (-1.2, 1.3, 2.2), 32), ((-.6, -1.05, 2.25), (-1.2, 1.3, 2.22), 32))
    F('a_maedchen', ((2.3, -5.7, 1.6), (.35, 1.4, 2.1), 28), ((1.95, -5.2, 1.6), (.3, 1.4, 2.1), 28))                                            # ueber die Schulter des Maedchens
    F('a_hoch', ((-2.2, -5.4, 1.25), (0, 3, 3.9), 21), ((-1.6, -4.5, 1.2), (0, 3, 4.3), 21))                                                      # von unten: Baer so gross wie die Buehne
    F('a_riese', ((0, -14.0, 2.3), (0, 6, 9.0), 19), ((.1, -12.0, 1.95), (0, 6, 9.8), 19))                                                        # 20 m hohes Bild ueber der Buehne
    F('a_papa', ((0, -12.0, 1.95), (0, 6, 9.0), 30), ((0, -11.4, 1.95), (0, 6, 12.0), 30), ((0, -11.0, 1.95), (0, 6, 15.5), 30))                       # Kap. 19: am 20 m hohen Papabild hinauf bis zur Muetze
    F('a_seite', ((9.9, -4.2, 2.4), (3.3, 4.4, 2.2), 25), ((9.2, -3.2, 2.2), (4.2, 5.4, 2.0), 25))                                               # Buehnenseite, dahinter der Mais
    F('a_flucht', ((8.6, -1.9, 1.7), (6.3, 6.5, 1.4), 27), ((8.5, -.9, 2.6), (6.3, 9, 2.2), 27), ((8.3, .3, 4.0), (6.2, 14, 3.3), 27))            # DU rennt in den Mais, Kamera steigt darueber
    F('a_hocker', ((-1.3, -1.6, 2.35), (0, 1.75, 1.62), 30), ((-.7, -.4, 2.1), (0, 1.75, 1.5), 30))                                              # leerer Hocker
    F('a_feld', ((-2.6, -12.6, 2.45), (6.5, 8, 5.2), 22), ((-1.8, -11.4, 2.35), (6.5, 8, 5.4), 22))                                              # Publikum von hinten, rechts neben der Buehne ueber dem Mais der Baer
    F('a_julefeld', ((-1.5, -4.6, 1.75), (4.6, 5, 3.4), 25), ((-1.2, -4.1, 1.75), (4.6, 5, 3.6), 25))                                            # Kap. 25: an Jule (-.5, -2.9) vorbei aufs Feld
if ANSICHT == 'b':
    F('b_saal', ((-1.7, 3.7, 3.0), (-.1, -9, 1.35), 24), ((-.6, 3.9, 3.0), (0, -9, 1.35), 24))                                                   # alle 300
    F('b_nahsaal', ((1.6, .6, 2.45), (.5, -8, 1.2), 25), ((.6, .4, 2.35), (.2, -8, 1.2), 25))                                                    # vorderste Reihen, ohne Hocker
    F('b_links', ((-1.6, -1.0, 1.85), (-3.3, -5.4, 1.2), 28), ((-2.4, -1.2, 1.8), (-3.4, -5.4, 1.2), 28))                                        # Gesichter linker Block
    F('b_weg', ((-1.6, .4, 2.5), (1.0, -7.5, 1.2), 26), ((-.3, -.9, 1.95), (1.2, -5.0, 1.05), 27), ((.75, -1.9, 1.3), (1.27, -3.6, 1.0), 28))     # Fahrt durch bis zum Maedchen
    F('b_maedchen', ((.85, -2.1, 1.2), (1.27, -3.6, 1.02), 31), ((1.0, -2.4, 1.15), (1.27, -3.6, 1.02), 31))
    F('b_jule', ((.95, 4.7, 2.75), (-.75, -1.6, 1.45), 28), ((.75, 4.2, 2.65), (-.75, -1.6, 1.45), 28))                                               # an Hocker vorbei auf Jule vor der Buehne
    F('b_paar', ((-1.9, -.5, 1.7), (-.85, -3.1, 1.3), 29), ((-1.45, -.7, 1.65), (-.85, -3.1, 1.3), 29))                                          # Kap. 25: Mama und Jule
    F('b_julenah', ((-1.0, -1.35, 1.55), (-.5, -2.9, 1.42), 33), ((-.8, -1.6, 1.55), (-.5, -2.9, 1.42), 33))
    F('b_kirche', ((-8.2, -15.5, 1.8), (-13.2, -37.4, 10.5), 36), ((-8.6, -16.6, 1.9), (-13.4, -37.4, 11), 36))                                  # Kirchturmuhr
if ANSICHT == 'c':
    F('c_wurst', ((-2.6, -5.0, 2.15), (-7.6, -7.2, 1.35), 27), ((-4.0, -5.7, 1.95), (-7.7, -7.35, 1.35), 28), ((-5.3, -6.5, 1.7), (-7.8, -7.45, 1.35), 29))   # an den Reihen vorbei zur Bude
    F('c_papa', ((-5.75, -6.5, 1.62), (-7.8, -7.35, 1.35), 30), ((-6.05, -6.65, 1.6), (-7.8, -7.35, 1.38), 30))
    F('c_papanah', ((-6.35, -6.8, 1.58), (-7.7, -7.35, 1.45), 33), ((-6.5, -6.88, 1.56), (-7.7, -7.35, 1.46), 33))
    F('c_zwei', ((-4.7, -6.9, 1.65), (-7.7, -6.65, 1.35), 28), ((-5.1, -6.8, 1.62), (-7.7, -6.65, 1.35), 28))
    F('c_becker', ((-6.35, -8.35, 1.7), (-7.6, -5.4, 1.5), 28), ((-6.45, -8.1, 1.68), (-7.6, -5.4, 1.5), 28))                                  # ueber Papas Schulter
    F('c_papag', ((-6.35, -4.7, 1.62), (-7.75, -7.6, 1.42), 30), ((-6.5, -4.95, 1.6), (-7.75, -7.6, 1.42), 30))                                  # ueber Beckers Schulter
    F('c_weg', ((-5.2, -8.2, 1.95), (-11.5, .5, 1.75), 26), ((-6.0, -6.9, 1.95), (-12.4, .8, 1.8), 26))                                          # Papa geht zur Maschine
