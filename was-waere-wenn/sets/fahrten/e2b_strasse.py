"""Kamerafahrten Lindenweg, Folge 2 Teil B. Jede Fahrt gehoert zu genau einer Ansicht (gleiche Kennung = gleicher Ordner).
Vorplatz z = 0, freie Flaeche x -5..5, y -1..5.8. Blicke nach -y sind erlaubt (Gegenseite ist gebaut)."""


def P(id, *S, **k):
    fahrt('e2b_strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if '--final' in sys.argv else 1, **k})


if ANSICHT == 'morgen':
    P('e2b_m1', ((-3.4, -7.0, 5.4), (0, 3.0, .9), 28), ((-2.1, -6.3, 4.9), (.1, 3.1, .95), 28))              # von oben schraeg (22 Grad) auf die Traube
    P('e2b_m2', ((-4.9, -1.9, 1.55), (1.8, 3.5, 1.3), 28), ((-3.6, -2.5, 1.55), (2.1, 3.5, 1.3), 28))         # Augenhoehe, seitlich an den Nachbarn entlang
    P('e2b_m3', ((.55, 7.0, 1.95), (-.5, -1.5, 1.15), 25), ((-.35, 7.0, 1.95), (-.1, -1.5, 1.15), 25))    # Gegenschuss von der Haustuer auf die Gesichter
if ANSICHT == 'tag':
    P('e2b_k1', ((-8.3, 3.9, 1.35), (-10.45, 7.2, 1.0), 28), ((-8.9, 4.2, 1.25), (-10.45, 7.2, .98), 28))  # Haustuer Frau Sommer, halbnah schraeg
    P('e2b_k2', ((-4.9, -3.9, 2.45), (-13.0, 2.9, .75), 24), ((-5.8, -3.6, 2.2), (-13.4, 2.9, .75), 24))      # Totale die Strasse entlang
    P('e2b_k3', ((-6.2, .2, .34), (-11.4, 4.6, .62), 26), ((-7.2, .3, .3), (-11.6, 4.8, .6), 26))           # tief ueber dem Gehweg
    P('e2b_k4', ((-5.75, -2.9, 1.5), (-5.0, -1.1, 1.52), 34))                                               # Suchzettel MIMI an der Laterne (steht)
if ANSICHT == 'nacht':
    P('e2b_n1', ((2.2, -4.6, 1.7), (4.6, 6, 2.5), 26), ((3.0, -4.4, 1.7), (5.0, 6, 2.6), 26))               # Nacht: Haus der Familie und Quasts Fenster
    P('e2b_n2', ((7.0, 2.7, 3.7), (8.15, 7.8, 4.12), 34), ((7.3, 3.1, 3.75), (8.15, 7.8, 4.12), 34))         # Quast am Fenster, halbnah
