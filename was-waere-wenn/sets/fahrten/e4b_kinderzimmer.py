"""Kamerafahrten e4b_kinderzimmer (Folge 4, Kapitel jule). Ansichten: a Abend, b Nacht (beide liegen), d Nacht (DU auf, Tuer offen), c Morgen, e Flur."""


def L(id, *S, **k):
    """Fahrt mit weitwinkligen Reservebildern dazwischen: sie fuellen Raender und Verdecktes, sonst bleiben unterwegs 10 % Luecken."""
    S = [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S]
    voll = '--final' in sys.argv or os.environ.get('FLICKEN')
    R = []
    for a, b in zip(S, S[1:]):
        for u in ((.33, .67) if len(S) == 2 else (.5,)):
            R.append(dict({q: tuple(v + (w - v) * u for v, w in zip(a[q], b[q])) for q in ('pos', 'ziel')}, linse=min(a['linse'], b['linse']) * .8))
    fahrt('e4b_kinderzimmer', id, S, **{'flicken': 5 if voll else 0, 'reserve': R, **k})


if ANSICHT == 'a':      # Abend: Chips auf der Matratze
    L('ab1', ((.55, -2.5, 1.5), (-.75, .8, .76), 27), ((-.5, -2.1, 1.18), (-1.05, .7, .66), 29))
if ANSICHT == 'b':      # Nacht: beide liegen
    L('na1', ((.35, -2.45, 1.6), (-.75, 1.0, .62), 27), ((-.35, -1.95, 1.42), (-1.0, 1.0, .5), 28))             # Totale, langsam heran
    L('na2', ((-.3, -1.45, .95), (-1.35, 1.0, .64), 29), ((-.55, -1.25, .9), (-1.42, 1.0, .64), 30))           # tief: Jules Gesicht vorn, DU dahinter
if ANSICHT == 'd':      # Nacht: DU steht auf und geht
    L('au1', ((-1.45, -1.6, .72), (-1.2, 1.1, .8), 27), ((-1.2, -1.6, .8), (-.1, 1.3, .84), 27), ((-.95, -1.6, .88), (.95, 1.6, .9), 27))   # ueber Jule hinweg, Schwenk zur Tuer
if ANSICHT == 'c':      # Morgen
    L('mo1', ((1.0, -2.4, 1.5), (-.6, .9, .74), 27), ((.1, -2.3, 1.36), (-.8, .9, .66), 27))
    L('mo2', ((.15, -1.6, 1.0), (-1.02, .7, .62), 30), ((-.35, -1.5, .92), (-1.1, .7, .6), 31))              # Jule nah, DU hinten auf der Bettkante
if ANSICHT == 'e':      # Flur
    L('fl1', ((-1.15, -2.3, 1.42), (.3, .5, 1.06), 28), ((.05, -2.05, 1.36), (.32, .5, 1.06), 28))
