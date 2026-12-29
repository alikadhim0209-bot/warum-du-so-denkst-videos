"""Fahrten Spielplatz, Folge 19."""
from e9_g1hilfe import ran, quer
def _f(id, a, b, linse, d=None, art=0):
    S = [dict(pos=a, ziel=b, linse=linse)]
    if d: S.append(dict(pos=(ran if art == 0 else quer)(a, b, d), ziel=b, linse=linse))
    fahrt('e19_spielplatz', id, S)
_f('a_schluss', (-.75, -5.3, 1.3), (.62, .2, 1.2), 28, .7, 0)
# ---------- Kapitel 12 (Teil C) ----------
_f('a_c_du', (-.3, -3.75, 1.2), (-.5, 0, 1.12), 29, .35, 0)          # DU links von vorn, rechts die zweite Schaukel
_f('a_c_anton', (1.0, -3.7, 1.3), (1.3, -.2, 1.02), 31, .3, 0)        # rechte Schaukel und Anton
_f('a_c_benno', (.45, -3.3, 1.12), (.7, 0, 1.02), 33, .25, 0)         # Benno auf der rechten Schaukel
_f('a_c_ende', (-.5, -5.6, 1.45), (.1, .4, 1.3), 25, .9, 0)           # letztes Bild
