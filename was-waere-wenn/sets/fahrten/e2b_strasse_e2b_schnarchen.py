"""Folge 2, Teil B, Kapitel "schnarchen": Nachbarn am Morgen, nah und schraeg von der Haustuer aus."""
if ANSICHT == 'morgen':
    P('e2b_sch3', ((-1.7, 5.3, 1.5), (1.5, 3.1, 1.34), 30), ((-1.25, 5.45, 1.48), (1.75, 3.1, 1.34), 30))
    P('e2b_sch7', ((2.35, 5.9, 1.5), (.35, 2.6, 1.22), 33), ((2.15, 5.65, 1.48), (.32, 2.6, 1.22), 33))          # Rahmen ohne Scheibe, Gegenrichtung zu sch3
if ANSICHT == 'nacht':
    P('e2b_sch4', ((.8, -3.1, 1.5), (3.3, 4.0, 1.45), 28), ((1.1, -2.95, 1.5), (3.4, 4.0, 1.45), 28))          # Nachbar mit Mofa, Haus der Familie links, Quasts Haus rechts
