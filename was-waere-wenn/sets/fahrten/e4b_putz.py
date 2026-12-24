"""Fahrten pu* (Folge 4, Kapitel "putzplan"). Kulisse komplett aus fahrten/e4b_strasse.py (Zaun von Frau Zoellner: y 4.8, x -12.4..-8.5, Plan bei (-9.6, 4.74), Hecke dahinter y 4.9..5.5 bis Hoehe 1).
DU steht am Zaun bei (-9.75, 4.05, .14), Frau Zoellner hinter der Hecke bei (-9.2, 5.95). Gewischt wird auf der Fahrbahn y -1.9..2.85, x -11..4."""
if ANSICHT == 'a':
    _q = open(os.path.join(ROOT, 'sets', 'fahrten', 'e4b_strasse.py'), encoding='utf-8').read()
    assert "    def E(id" in _q
    exec(compile(_q.split("    def E(id")[0], 'fahrten/e4b_strasse.py', 'exec'))

    def U(id, *S, **k):
        fahrt('e4b_putz', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _FIN else 0, **k})
    U('pua', ((-6.0, 1.5, 1.55), (-9.3, 4.9, 1.0), 27), ((-6.4, 1.7, 1.5), (-9.4, 4.9, 1.0), 27))                    # Zaun, Haus, DU kommt den Gehweg entlang
    U('pub', ((-9.05, 2.75, 1.25), (-9.65, 4.75, .8), 32), ((-9.2, 3.1, 1.18), (-9.62, 4.75, .8), 32))               # ueber DUs Schulter auf den Plan
    U('puc', ((-9.42, 3.55, .92), (-9.6, 4.74, .8), 38), ((-9.5, 4.02, .86), (-9.6, 4.74, .78), 38))                 # Plan nah
    U('pud', ((-8.5, 6.95, 1.62), (-9.85, 4.1, 1.02), 31), ((-8.65, 6.7, 1.56), (-9.85, 4.1, 1.03), 31))             # aus dem Garten ueber die Hecke auf DU, dahinter die Strasse
    U('pue', ((-7.75, 3.15, 1.25), (-9.9, 5.0, 1.12), 28), ((-7.95, 3.25, 1.25), (-9.9, 5.0, 1.12), 28))             # beide: DU links vor, Zoellner rechts hinter der Hecke
    U('puf', ((-10.35, 3.2, 1.1), (-9.3, 5.95, 1.42), 32), ((-10.2, 3.45, 1.12), (-9.25, 5.95, 1.44), 32))           # auf Frau Zoellner, leicht von unten
    U('pug', ((-10.3, 4.55, 1.6), (-6.6, .6, .55), 27), ((-10.0, 4.5, 1.52), (-6.5, .5, .5), 27))                    # hinter DU auf die Strasse
    U('puh', ((-7.2, 1.9, .8), (-6.2, .5, .05), 31), ((-7.0, 1.75, .72), (-6.1, .45, .05), 31))                      # Fahrbahn nah: Dreck
    U('put', ((3.2, -7.9, 4.0), (-4.2, 1.4, .3), 24), ((2.9, -7.8, 3.9), (-4.2, 1.4, .3), 24))                       # grosse Totale
    U('puw', ((-1.0, -.9, .42), (-5.5, .6, .5), 28), ((-1.5, -.85, .4), (-5.5, .6, .5), 28))                         # tief: Mopps
    U('pux', ((-.6, -1.4, 1.5), (-4.4, .9, 1.25), 31), ((-.9, -1.3, 1.5), (-4.4, .9, 1.25), 31))                     # Reihe halbnah
    U('puy', ((-2.6, 1.1, 1.45), (-4.5, 3.35, 1.25), 31), ((-2.8, 1.3, 1.45), (-4.5, 3.35, 1.28), 31))               # Laterne mit Pulli
