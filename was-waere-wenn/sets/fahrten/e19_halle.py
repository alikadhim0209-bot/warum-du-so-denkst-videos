"""Fahrten Turnhalle, Folge 19."""
from e9_g1hilfe import ran, quer
def _f(id, a, b, linse, d=None, art=0, n=2):
    S = [dict(pos=a, ziel=b, linse=linse)]
    if d: S.append(dict(pos=(ran if art == 0 else quer)(a, b, d), ziel=b, linse=linse))
    fahrt('e19_halle', id, S, **({'flicken': 0} if id[:2] == 'c_' and id != 'c_boden' and '--final' not in __import__('sys').argv else {}))
_f('a_leer', (-2.6, 10.6, 2.75), (.5, 1.0, .55), 25, .9, 0)      # von der Buehne ueber DUs Schulter in den Saal
_f('a_buehne', (1.2, -1.2, 1.75), (0, 8.6, 1.9), 28, .9, 0)        # aus dem Saal zur Buehne
_f('a_profil', (2.75, 9.55, 1.8), (-1.0, 5.5, 1.08), 22, .4, 0)     # DU am Mikrofon im Profil (rechts), leerer Saal, Bennos Stuhl r1p12 links
# ---------- Kapitel 11 (Teil C), Namen mit c_ ----------
_f('c_uhr', (-5.2, -8.6, 2.9), (2.2, 5.5, 2.5), 24, .8, 1)            # voller Saal von hinten links: Uhr rechts, Banner, Buehne
_f('c_voll', (-1.5, 11.3, 2.9), (.6, 0, .8), 24, .6, 0)                # von der Buehne ueber DU in den Saal
_f('c_du', (.22, .8, 1.7), (-.1, 8.6, 3.0), 24, .6, 0)                # DU am Mikrofon, darueber das Banner
_f('c_voss', (1.75, 8.3, 1.45), (1.46, 5.3, 1.12), 30, .4, 0)          # Vossens mit Luecke, von vorn
_f('c_frage', (-1.7, 6.75, 1.75), (-.36, 8.95, 1.83), 32, .3, 0)       # DU halbnah
_f('c_probst', (-1.5, 8.0, 1.75), (-3.6, 6.9, 1.3), 32, .25, 0)        # Frau Probst links an der Buehne
_f('c_schulter', (-.55, 3.4, 1.5), (-.35, 8.9, 1.6), 30, .45, 0)       # Gang, ueber Reihe 1 zu DU
_f('c_anton', (-.55, 7.45, 1.25), (-.95, 5.3, 1.1), 32, .3, 0)         # Anton gross von vorn
_f('c_mama', (-1.2, 6.7, 1.55), (-1.55, 4.3, 1.15), 32, .25, 1)
_f('c_papa', (-.35, 6.5, 1.5), (-1.0, 4.3, 1.2), 32, .2, 1)
_f('c_aus', (1.2, 11.3, 3.2), (-.9, 0, .6), 22, .7, 0)                  # Reihe fuer Reihe geht aus
_f('c_danke', (-2.5, .7, 1.85), (-.45, 8.7, 1.3), 28, .5, 1)           # DU ueber leere Reihen
_f('c_weit', (.25, -11.4, 2.3), (-.1, 8.6, 1.9), 26, 1.1, 0)            # ganz hinten, DU winzig
_f('c_profil', (2.3, 10.0, 1.85), (-.7, 6.6, 1.5), 24, .35, 0)         # DU rechts, Bennos Stuhl links
_f('c_stille', (-1.36, 6.7, 1.76), (-.36, 8.95, 1.86), 33, .55, 0)      # DUs Gesicht, sehr langsam heran
_f('c_total', (5.5, -11.0, 3.6), (-1.2, 4, .6), 22, .7, 0)              # leere Halle gegen das Licht
fahrt('e19_halle', 'c_nah', [dict(pos=(1.5, 7.35, .74), ziel=(1.46, 5.7, .36), linse=46), dict(pos=(1.5, 7.3, .92), ziel=(1.46, 5.7, .64), linse=46)])   # Bennos Stuhl, tief, hebt sich kaum
_f('c_mikro', (1.95, 8.6, 1.8), (-.3, 8.82, 1.86), 30, .2, 1)           # DU im Profil am Mikrofon
_f('c_benno', (1.42, 8.0, 1.08), (1.46, 5.72, 1.0), 30, .22, 0)          # Benno ganz, von vorn
_f('c_hier', (1.2, 11.0, 2.6), (-.4, 4.6, .7), 26, .35, 0)              # ueber DUs Schulter: Benno allein im Saal
_f('c_klatsch', (-1.2, -5.2, 1.9), (.1, 8.4, 2.7), 24, .5, 0)           # Totale mit Wimpeln
_f('c_boden', (1.0, 7.6, .3), (1.35, 4.6, .44), 28, .35, 1)             # knapp ueber den Dielen vor Reihe 1
_f('c_fvoss', (1.25, 7.75, 1.3), (1.2, 5.4, 1.0), 32, .25, 0)
_f('c_hvoss', (1.62, 7.75, 1.32), (1.8, 5.3, 1.1), 35, .3, 0)          # Herr Voss gross, neben ihm der leere Stuhl
# ---- Teil A, Kapitel 01: volle Halle von der Buehne, und von DUs Ruecken bis vor Bennos Stuhl (r1p12) ----
for _id, _S, _l in (('a_e19saal', [((1.5, 9.7, 3.0), (-.35, 1.6, .55)), ((1.1, 9.1, 2.8), (-.35, 1.6, .5))], 25),
                    ('a_e19reihe', [((.5, 11.2, 2.2), (.12, 5.0, .95)), ((1.2, 9.3, 1.95), (1.0, 4.9, .7)), ((1.75, 7.7, 1.45), (1.42, 5.1, .5)), ((1.72, 6.75, 1.05), (1.46, 5.2, .47))], 27)):
    if _id in sys.argv[sys.argv.index('--fahrt') + 1].split(','):
        fahrt('e19_halle', _id, [dict(pos=a, ziel=b, linse=_l) for a, b in _S])
