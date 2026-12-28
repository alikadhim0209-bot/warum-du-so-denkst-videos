"""Kamerafahrten in Timos Garten (Folge 4, Teil B). Gleiche Fahrten in beiden Ansichten: <id>a = dunkel, <id>b = Terrassenlicht an.
Gleiche Geometrie und Kamera, also darf mitten in einer Einstellung von a auf b geschnitten werden (Licht geht an).
Grill (0, .5), Kind rechts daneben (.62, .42), Timo auf der Terrasse links, Strasse hinten (+y), Haus der Familie vorn (-y)."""


def F(id, *P, **k):
    if len(P) == 2:                       # Mitte immer selbst rendern: Lichterkette und Zaun sind duenn, sonst Geisterbilder; k.weg(.5) ist damit voll scharf
        m = lambda a, b: tuple(round((x + y) / 2, 4) for x, y in zip(a, b))
        P = (P[0], (m(P[0][0], P[1][0]), m(P[0][1], P[1][1]), (P[0][2] + P[1][2]) / 2), P[1])
    fahrt('e4b_timogarten', id + ANSICHT, [dict(pos=p, ziel=z, linse=l) for p, z, l in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 4)) if '--final' in sys.argv else int(os.environ.get('FAHRT_FLICKEN', 0)), **k})


F('totale', ((3.0, -4.95, 2.3), (-.65, 1.1, 1.02), 25), ((2.2, -4.75, 2.1), (-.6, 1.1, 1.0), 25))        # Totale fuer die Gruppe
F('tuer', ((2.3, -1.75, 1.45), (-2.9, 1.1, 1.05), 28), ((1.75, -1.5, 1.4), (-2.9, 1.1, 1.05), 28))        # am Grill vorbei auf die Terrassentuer
F('grill', ((-.95, -2.1, 1.2), (.3, .45, .86), 34), ((-.6, -1.45, 1.1), (.34, .45, .86), 34))             # eng auf Grill und Kind
F('schulter', ((-3.15, -1.75, 1.7), (.1, .5, .93), 30), ((-2.85, -1.6, 1.64), (.12, .5, .92), 30))      # ueber Timos Schulter aufs Kind
F('zwei', ((.75, -3.5, 1.3), (.3, .6, 1.02), 31), ((.3, -3.35, 1.25), (.3, .6, 1.02), 31))                # Halbnah zu zweit, hinten Strasse und Petersens Lampe
F('oben', ((1.9, -3.0, 3.0), (.05, .35, .6), 28), ((1.55, -2.6, 2.8), (.05, .35, .62), 28))               # schraeg von oben auf den Kreis
F('zurueck', ((-1.3, 3.3, 1.62), (.75, -1.8, .95), 27), ((-.75, 3.2, 1.55), (.75, -1.8, .95), 27))        # Gegenrichtung: Haus der Familie

# ---------- Kapitel "wecken" (shots3d/06_wecken.js), nur mit Licht ----------
if ANSICHT == 'b':
    F('wecmund', ((1.6, -2.35, 1.42), (-.95, -.35, 1.28), 36), ((1.4, -2.19, 1.4), (-.95, -.35, 1.28), 36))      # von vorn auf Timo, dahinter Terrasse und Tuer: elf Haende
    F('weczoe', ((-.5, -2.0, 1.4), (1.25, .3, 1.2), 34), ((-.25, -1.75, 1.4), (1.25, .3, 1.2), 34))         # Frau Zoellner halbnah, dahinter Nachbarn, Zaun, Zwerg
    F('wectimo', ((.75, -1.95, 1.3), (-1.0, -.3, 1.28), 33), ((.5, -1.75, 1.3), (-1.0, -.3, 1.28), 33))     # Timo halbnah, dahinter Kartons und Haus
    F('wecgesicht', ((-.85, -.95, 1.12), (.58, .45, .9), 36), ((-.6, -.8, 1.08), (.58, .45, .9), 36))       # Kind nah, Grill im Vordergrund
    F('wecnase', ((-.85, -1.5, 1.05), (.85, 0, 1.0), 32), ((-.65, -1.35, 1.02), (.85, 0, 1.0), 32))         # Frau Zoellner und Kind, Nase an Nase
    F('weckalle', ((.55, -2.4, 1.5), (2.05, -.1, 1.38), 33), ((.8, -2.1, 1.48), (2.05, -.1, 1.38), 33))     # Kalle nah, dahinter Hecke und Liegestuhl
