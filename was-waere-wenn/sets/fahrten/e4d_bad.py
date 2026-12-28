"""Kamerafahrten im Bad (Folge 4, Kapitel 14). Raum x -2.1..1.5, y -2.9..0; Spiegelebene y = 0, dahinter die Spiegelwelt (siehe sets/e4d_bad.py).
DU am Becken: (-.2, -.62), Mama in der Tuer: (1.45, -1.6). Die Koepfe der Figuren sind rund .75 m breit, deshalb die seitlichen Standorte."""
LICHT = (.12, -.42, -.9)      # Schattenrichtung der Figuren: Lampen ueber dem Spiegel
FL = 6 if '--final' in sys.argv else 0      # im Entwurf (halbe Groesse) zaehlt fahrt.py Luecken, die keine sind


def f(id, a, b, linse):
    fahrt('e4d_bad', id, [{'pos': a[0], 'ziel': a[1], 'linse': linse}, {'pos': b[0], 'ziel': b[1], 'linse': linse}], sonne=LICHT, flicken=FL)


if ANSICHT == 'a':
    # s1: ueber DUs rechte Schulter in den Spiegel, langsam heran. Gesicht im Spiegel, Mama in der gespiegelten Tuer rechts daneben
    f('s1', ((.98, -1.78, 1.5), (.55, 0, 1.36)), ((.86, -1.52, 1.48), (.5, 0, 1.36)), 29)
    # s3: Profil von der Seite, DU links am Becken, Mama rechts hinten in der Tuer
    f('s3', ((-2.02, -1.42, 1.42), (-.2, -1.12, 1.22)), ((-1.85, -1.3, 1.42), (-.1, -1.05, 1.22)), 31)
    # s4: Gegenschuss, Mama halbnah in der Tuer
    f('s4', ((-.62, -.95, 1.42), (1.5, -1.56, 1.18)), ((-.36, -1.02, 1.42), (1.5, -1.56, 1.2)), 33)
    # s5: Zweier aus dem Flur durch die Tuer: Mama links von hinten, DU rechts am Becken
    f('s5', ((3.32, -1.98, 1.5), (0, -1.2, 1.12)), ((3.1, -1.93, 1.48), (0, -1.15, 1.13)), 35)
    # s6: Totale aus der Ecke ueber der Wanne: DU, Spiegelbild, Mama
    f('s6', ((-1.86, -2.76, 1.62), (.35, -1.1, 1.02)), ((-1.6, -2.66, 1.56), (.42, -1.08, 1.05)), 27)
    # Kamera hinter der Spiegelebene ("aus dem Spiegel"): Spiegelwelt aus, sonst stuenden Becken und Becher doppelt da
    for _o in KOPIEN:
        _o.hide_render = True
    # s2: nah auf Halsausschnitt und Haende
    f('s2', ((-.32, .5, 1.36), (-.2, -.62, .96)), ((-.26, .34, 1.32), (-.2, -.62, .96)), 32)
    # s7: DU von vorn, Mama hinten in der Tuer (links im Bild)
    f('s7', ((-.16, .85, 1.42), (.22, -1.0, 1.18)), ((-.12, .68, 1.41), (.24, -1.0, 1.18)), 27)
    for _o in KOPIEN:
        _o.hide_render = False
