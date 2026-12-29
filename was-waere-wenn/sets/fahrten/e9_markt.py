"""Fahrten Markt, Folge 9 (Samstag, Sonne 34 Grad)."""
from e9_g2hilfe import F9, P, DU, JULE, WIEBKE, BECKER, ente_puppe
_S = 'e9_markt'
_brunnen = [P(DU, 1.3, -4.3), ente_puppe(.6, -4.4), P(JULE, 2.4, -4.9)]
_volk = [P((1.5 + .09 * (i * 5 % 4), ('#c9a0d8', '#e8b050', '#7fb0e0', '#e0806a')[i % 4]), x, y) for i, (x, y) in enumerate(((-2.6, -6.7), (-2.2, -7.6), (-1.2, -8.1), (-.4, -8.8), (1.7, -8.8), (2.4, -8.0), (3.4, -7.7), (4.3, -6.9), (-.3, -7.7), (1.4, -7.9)))] + [P(WIEBKE, .6, -8.6)]
F9(_S, 'brunnen', (-2.6, -8.0, 1.7), (.6, -1.0, 1.7), 26, .6, 1, _brunnen)
F9(_S, 'nah', (-.2, -6.9, 1.4), (1.4, -4.2, 1.15), 31, .2, 0, _brunnen + [P(BECKER, 2.6, -5.9)])
F9(_S, 'boden', (-.4, -7.4, 2.1), (2.0, -3.9, .2), 30, puppen=_brunnen[:1])
F9(_S, 'turm', (1.8, -4.8, 1.3), (.3, 8, 6.2), 30)
F9(_S, 'volk', (1.9, -2.6, 1.8), (.9, -9.0, 1.2), 25, .3, 0, _volk)
F9(_S, 'e19c_hutnah', (1.3, -6.75, 1.02), (1.53, -5.6, .36), 34, .12, 0)      # Folge 19, Kapitel 12: gross von schraeg oben in den Hut, die Muenze faellt hinein
F9(_S, 'e19c_hut', (1.05, -8.0, .62), (1.5, -5.6, .62), 30, .3, 0, [P(DU, 1.6, -5.3)])      # Folge 19, Kapitel 12: der Hut des Pantomimen, tief
# ---- Folge 19, Teil A (Kapitel 02): Fussgaengerzone. Pantomime (1.6, -5.3), sein Hut (1.5, -5.6). Paar auf dem Brunnenrand (-1.15, -2.2) und (-1.15, -3.0), Blick -x ----
if any(q.startswith('e19a_') for q in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _z19 = lambda a, b, n, l: [dict(pos=tuple(p + (q - p) * i / (n - 1) for p, q in zip(a[0], b[0])), ziel=tuple(p + (q - p) * i / (n - 1) for p, q in zip(a[1], b[1])), linse=l) for i in range(n)]
    for _i, _S19 in {'e19a_flug': _z19(((6.6, -7.4, 5.8), (-.6, -1.4, .2)), ((3.1, -8.4, 2.3), (.3, -2.4, 1.0)), 5, 26),
                     'e19a_pant': _z19(((.55, -9.0, 1.3), (1.35, -4.6, .85)), ((1.05, -7.9, 1.05), (1.48, -5.0, .72)), 2, 29),
                     'e19a_paar': _z19(((-4.4, -4.5, 1.35), (-1.35, -2.55, .98)), ((-3.8, -3.8, 1.3), (-1.3, -2.6, 1.0)), 2, 30)}.items():
        if _i in sys.argv[sys.argv.index('--fahrt') + 1].split(','):
            fahrt('e9_markt', _i, _S19)
