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
