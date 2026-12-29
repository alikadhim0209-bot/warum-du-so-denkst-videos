"""Fahrten Spielplatz, Folge 19."""
from e9_g1hilfe import ran, quer
def _f(id, a, b, linse, d=None, art=0):
    S = [dict(pos=a, ziel=b, linse=linse)]
    if d: S.append(dict(pos=(ran if art == 0 else quer)(a, b, d), ziel=b, linse=linse))
    fahrt('e19_spielplatz', id, S)
_f('a_schluss', (-.75, -5.3, 1.3), (.62, .2, 1.2), 28, .7, 0)
