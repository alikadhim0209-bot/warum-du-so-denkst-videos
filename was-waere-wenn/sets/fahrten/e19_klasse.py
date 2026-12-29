"""Fahrten in DUs Klasse (Folge 19), Masse im Kopf von sets/e19_klasse.py. Teil A oben, andere Teile haengen unten an."""
def _F(id, *S, linse=28, n=2):
    if id in sys.argv[sys.argv.index('--fahrt') + 1].split(',') or 'alle' in sys.argv:
        P_ = [tuple(tuple(p + (q - p) * i / (n - 1) for p, q in zip(S[0][k], S[1][k])) for k in (0, 1)) for i in range(n)] if len(S) == 2 else S
        fahrt('e19_klasse', id, [dict(pos=a, ziel=b, linse=linse) for a, b in P_], flicken=4 if '--final' in sys.argv else 0)
if ANSICHT == 'a':
    _F('a_drei', ((-.12, 1.25, 1.5), (0, -1.7, .98)), ((.02, .35, 1.4), (0, -1.7, 1.06)), linse=27, n=3)            # von vorn: rechts Anton, DU, links der leere Stuhl; u 1 halb nah
    _F('a_du', ((.42, .05, 1.3), (-.05, -1.72, 1.12)), ((.24, -.42, 1.27), (-.03, -1.72, 1.16)), linse=31)              # DU nah
    _F('a_leer', ((-.4, -.3, 1.35), (.35, -1.76, 1.02)), ((-.05, -.3, 1.27), (.72, -1.83, .88)), linse=30)       # an DU vorbei zum leeren Stuhl
    _F('a_jacke', ((-1.62, -2.0, 1.44), (-2.6, -3.44, 1.44)), ((-1.8, -2.32, 1.45), (-2.74, -3.45, 1.45)), linse=30)       # Garderobe, Haken BENNO mit der Jacke
    _F('a_tisch', ((.62, -.42, .98), (.12, -1.12, .72)), ((.5, -.6, .93), (.13, -1.05, .71)), linse=36)               # tief auf den Bleistift
    _F('a_stuhl', ((1.96, -.98, 1.5), (.33, -1.82, .86)), ((1.9, -1.12, 1.42), (.4, -1.82, .82)), linse=24)               # leerer Stuhl, Tasche faellt
    _F('a_probst', ((-1.35, .55, 1.55), (-.35, 2.7, 1.3)), ((-1.05, .85, 1.5), (-.33, 2.7, 1.32)), linse=30)           # Frau Probst am Pult
    _F('a_buch', ((-.35, 2.62, 1.45), (-.36, 2.1, .78)), ((-.35, 2.55, 1.28), (-.36, 2.12, .78)), linse=34)             # ihr Blick ins Klassenbuch
    _F('a_ganz', ((2.7, 2.6, 2.0), (-.5, -1.5, .85)), ((2.2, 2.4, 1.85), (-.4, -1.5, .9)), linse=25)                    # ganze Klasse von vorn rechts
else:
    _F('b_haken', ((-2.1, -1.75, 1.45), (-2.74, -3.45, 1.4)), ((-2.35, -2.2, 1.42), (-2.76, -3.45, 1.38)), linse=33)     # Haken 7 leer
if ANSICHT == 'a':   # Teil A, Kapitel 05
    _F('a_hinten', ((1.5, -3.25, 1.95), (-.15, 1.6, 1.05)), ((1.15, -3.2, 1.9), (-.18, 1.6, 1.08)), linse=26)            # ueber DUs Ruecken nach vorn zu Frau Probst
    _F('a_plakat', ((.55, .9, 1.65), (-.45, 3.3, 1.62)), ((.35, 1.15, 1.63), (-.45, 3.3, 1.64)), linse=29)               # Tafel mit Plakat, Frau Probst daneben
# ---- Teil C, Kapitel 10 (und 12) ----
if ANSICHT == 'a':
    _F('a_c_zeigt', ((.15, 1.05, 1.6), (.2, -1.7, 1.28)), ((.1, .75, 1.56), (.2, -1.7, 1.3)), linse=26)            # DU steht auf dem Stuhl, links der leere, rechts Anton
    _F('a_c_sicht', ((.8, -1.78, 1.12), (.55, .6, 1.24)), ((.8, -2.0, 1.02), (.55, .6, 1.24)), linse=23)            # aus der Sicht des leeren Stuhls, weicht zurueck
    _F('a_c_rutscht', ((2.05, -.05, 1.45), (.5, -1.75, .86)), ((1.95, -.15, 1.42), (.52, -1.78, .84)), linse=27)         # der leere Stuhl rutscht
    _F('a_c_tuer', ((2.0, -1.6, 1.72), (3.5, -2.3, .62)), ((2.15, -1.65, 1.66), (3.52, -2.3, .66)), linse=24)       # Schritte zur Tuer (rechte Wand, y -2.3, malt die Engine)
    _F('a_c_hand', ((.5, -.1, 1.62), (.36, -1.75, .98)), ((.52, -.22, 1.58), (.4, -1.75, .95)), linse=28)          # DUs Hand auf dem leeren Sitz
