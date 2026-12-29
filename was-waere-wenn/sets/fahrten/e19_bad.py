"""Fahrten im Bad am Morgen, Folge 19 (01, 05, 10). DU neben dem Becken (.12, -.62), Spiegelbild (.12, .62): so sieht man das Hemd.
e19spiegel: ueber die Schulter in den Spiegel. u 0 = einen Schritt zurueck (halber Raum, Uhr), u .3 = halb mit Uhr, u .5 = halbnah, u 1 = nah am Gesicht im Spiegel (Kamera neben DU, dort nur: 'bild').
e19becken: tief von der Seite aufs Becken, wenn der Strahl aus der Luft kommt."""
LICHT = (.12, -.42, -.9)
FL = 6 if '--final' in sys.argv else 0
_e19 = [((1.45, -2.15, 1.52), (-.24, 0, 1.2)), ((1.44, -1.64, 1.48), (-.2, 0, 1.28)), ((1.32, -1.2, 1.44), (-.12, .1, 1.24)), ((1.02, -.86, 1.41), (.02, .35, 1.12)), ((.8, -.6, 1.38), (.1, .62, 1.02))]
fahrt('e19_bad', 'e19spiegel', [{'pos': a, 'ziel': b, 'linse': 27} for a, b in _e19], sonne=LICHT, flicken=FL)
fahrt('e19_bad', 'e19becken', [{'pos': a, 'ziel': b, 'linse': 30} for a, b in (((.95, -1.35, 1.42), (-.2, -.3, 1.0)), ((.72, -1.15, 1.36), (-.2, -.3, 1.0)))], sonne=LICHT, flicken=FL)
# Kapitel 05: Tuer zum Bad vom Flur aus, DU steht in der Oeffnung (1.62, -1.58), Blick 0
fahrt('e19_bad', 'e19tuer', [{'pos': a, 'ziel': b, 'linse': 29} for a, b in (((3.32, -2.25, 1.45), (1.55, -1.55, 1.12)), ((3.2, -2.1, 1.42), (1.55, -1.55, 1.14)))], sonne=LICHT, flicken=FL)
