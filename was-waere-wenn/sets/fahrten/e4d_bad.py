"""Kamerafahrten im Bad (Folge 4, Kapitel 14). Raum x -2.1..1.5, y -2.9..0; Spiegelebene y = 0, dahinter die Spiegelwelt (siehe sets/e4d_bad.py).
DU am Becken: (-.2, -.62), Mama in der Tuer: (1.45, -1.6). Die Koepfe der Figuren sind rund .75 m breit, deshalb die seitlichen Standorte."""
LICHT = (.12, -.42, -.9)      # Schattenrichtung der Figuren: Lampen ueber dem Spiegel
FL = 6 if '--final' in sys.argv else 0      # im Entwurf (halbe Groesse) zaehlt fahrt.py Luecken, die keine sind


def f(id, a, b, linse):
    fahrt('e4d_bad', id, [{'pos': a[0], 'ziel': a[1], 'linse': linse}, {'pos': b[0], 'ziel': b[1], 'linse': linse}], sonne=LICHT, flicken=FL)


if ANSICHT == 'a':
    # s1: ueber DUs rechte Schulter in den Spiegel, langsam heran. Gesicht im Spiegel, Mama in der gespiegelten Tuer rechts daneben
    f('s1', ((1.08, -1.76, 1.5), (.62, 0, 1.36)), ((.98, -1.5, 1.48), (.56, 0, 1.36)), 28)
    # s3: Profil von der Seite, DU links am Becken, Mama rechts hinten in der Tuer
    f('s3', ((-2.02, -1.42, 1.42), (-.2, -1.12, 1.22)), ((-1.85, -1.3, 1.42), (-.1, -1.05, 1.22)), 29)
    # s4: Gegenschuss, Mama halbnah in der Tuer
    f('s4', ((-.62, -.95, 1.42), (1.5, -1.56, 1.33)), ((-.36, -1.02, 1.42), (1.5, -1.56, 1.36)), 32)
    # s5: Zweier aus dem Flur durch die Tuer: Mama (Anker schwelle) links von hinten, DU rechts am Becken
    f('s5', ((4.08, -2.55, 1.5), (0, -1.36, 1.1)), ((3.82, -2.46, 1.48), (0, -1.34, 1.1)), 38)
    # s6: Totale aus der Ecke neben der Wanne: DU, Spiegelbild, Mama
    f('s6', ((-1.2, -2.8, 1.62), (.5, -1.2, 1.06)), ((-1.0, -2.72, 1.58), (.6, -1.2, 1.07)), 25)
    # Kamera hinter der Spiegelebene ("aus dem Spiegel"): Spiegelwelt aus, sonst stuenden Becken und Becher doppelt da
    for _o in KOPIEN:
        _o.hide_render = True
    # s2: nah auf Halsausschnitt und Haende
    f('s2', ((.06, .5, 1.36), (-.2, -.62, .94)), ((0, .32, 1.31), (-.2, -.62, .93)), 33)
    # s7: DU von vorn, Mama hinten in der Tuer (links im Bild)
    f('s7', ((-.16, .85, 1.42), (.22, -1.0, 1.18)), ((-.12, .68, 1.41), (.24, -1.0, 1.18)), 27)
    for _o in KOPIEN:
        _o.hide_render = False
