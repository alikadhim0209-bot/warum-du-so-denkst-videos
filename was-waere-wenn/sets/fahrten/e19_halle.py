"""Fahrten Turnhalle, Folge 19."""
from e9_g1hilfe import ran, quer
def _f(id, a, b, linse, d=None, art=0, n=2):
    S = [dict(pos=a, ziel=b, linse=linse)]
    if d: S.append(dict(pos=(ran if art == 0 else quer)(a, b, d), ziel=b, linse=linse))
    fahrt('e19_halle', id, S)
_f('a_leer', (-2.6, 10.6, 2.75), (.5, 1.0, .55), 25, .9, 0)      # von der Buehne ueber DUs Schulter in den Saal
_f('a_buehne', (1.2, -1.2, 1.75), (0, 8.6, 1.9), 28, .9, 0)        # aus dem Saal zur Buehne
_f('a_profil', (2.95, 10.1, 2.15), (-1.5, 5.75, 1.25), 21, .4, 0)     # DU am Mikrofon im Profil (rechts), leerer Saal, Bennos Stuhl r1p12 links
