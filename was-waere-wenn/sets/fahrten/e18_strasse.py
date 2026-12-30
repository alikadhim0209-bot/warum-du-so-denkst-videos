"""Fahrten e18_strasse. Namen <ansicht>_<name>. Probe: E11_PROBE=<ordner> [E11_EINS=1]
z = dict(...) sind die Angaben fuer zustand(): Tueren und Fluegel, die in dieser Fahrt offen stehen."""
from functools import partial
import e11_bhilfe
from e11_bhilfe import zug, kreis
e11_bhilfe.stoffe()
_G = partial(e11_bhilfe.F, 'e18_strasse', ANSICHT, **({} if '--final' in sys.argv else {'flicken': 0}))


def _F(id, *S, z={}, **k):
    _G(id, *S, vorher=partial(zustand, **z), **k)


_du, _li = [P(DU, .75, -1.0)], [P((1.5, '#a884d0'), 1.0, -11.5, .25)]
_reihe = [P((1.6 + .06 * (i * 7 % 5), ('#c94a3a', '#4f6fa8', '#d9a53a', '#5a9a6a', '#8a6fd0')[i % 5]), 12 - 2 * i, -2) for i in range(13)]
_weit = zug((5.6, -9.3, 1.75), (.55, 0, 1.6), (4.9, -8.4, 1.65), (.55, 0, 1.5), 31, 2)
V = ANSICHT
# ---- Haustuer: in jeder Ansicht dieselben Kameras, damit 01, 08 und 12 deckungsgleich sind
_F('tuer', *zug((3.5, -3.5, 1.5), (.45, -.5, 1.12), (3.0, -3.0, 1.42), (.5, -.5, 1.12), 30, 2), puppen=_du)
_F('weit', *_weit, puppen=_du)
if V in 'mndt':
    _F('klingel', *zug((.80, -.68, 1.25), (.90, 0, 1.22), (.84, -.52, 1.235), (.915, 0, 1.22), 36, 2))
    _F('du', *zug((-1.35, -1.45, 1.32), (1.0, -1.22, 1.18), (-1.0, -1.42, 1.28), (1.0, -1.2, 1.18), 34, 2), puppen=_du)
    _F('tief', *zug((-.3, -2.75, .24), (.6, -.9, .17), (.0, -2.5, .2), (.65, -.9, .17), 38, 2), puppen=_du)
if V in 'ma':
    _gz = {} if V == 'a' else dict(nachbar={(-7, 1): AUF})
    _F('laengs', *zug((6.4, -4.9, 1.85), (-8, -1.7, 1.15), (5.0, -4.7, 1.75), (-8, -1.7, 1.15), 30, 2), puppen=_reihe)
    _F('laengslang', *zug((14, -6.5, 1.5), (13.2, 0, 1.45), (-14, -6.5, 1.5), (-14.8, 0, 1.45), 30, 15), puppen=_reihe)
    _F('nachbar', *zug((-4.9, -4.2, 1.5), (-6.8, -.3, 1.15), (-5.2, -3.7, 1.45), (-6.8, -.3, 1.15), 31, 2), puppen=[P(PAPA, -7, .15)] if V == 'a' else [P(PAPA, -7.7, -1.0)])
if V == 'm':
    _F('nachbarauf', *zug((-4.9, -4.2, 1.5), (-6.8, -.3, 1.15), (-5.2, -3.7, 1.45), (-6.8, -.3, 1.15), 31, 2), puppen=[P(PAPA, -7, .15)], z=dict(nachbar={(-7, 1): AUF}))
if V in 'mdt':
    _F('gegen', *zug((2.3, -3.0, 1.6), (.2, -11, 1.75), (2.0, -3.9, 1.6), (.3, -11, 1.75), 32, 2), puppen=_li)
    _F('gegennah', *zug((1.5, -7.9, 1.6), (1.0, -11, 1.72), (1.35, -8.5, 1.62), (1.0, -11, 1.72), 34, 2), puppen=_li, z=dict(fenster=0))
if V == 'm':
    _F('gegenauf', *zug((1.5, -7.9, 1.6), (1.0, -11, 1.72), (1.35, -8.5, 1.62), (1.0, -11, 1.72), 34, 2), puppen=_li, z=dict(fenster=100))
    _F('start', *zug((2.7, -3.1, .95), (.72, -.6, .82), (2.25, -2.6, .95), (.76, -.55, .84), 29, 2), puppen=_du)      # 01 Bild 1: Fuesse und Klingel zugleich
    _F('letzt', *zug((-5.5, -3.3, 1.4), (-6.6, -1.1, 1.12), (-5.75, -2.9, 1.38), (-6.6, -1.1, 1.14), 34, 2), puppen=[P((1.55, '#a884d0'), -6.5, -1.2)])      # 10: Frau Lindner auf null, am letzten Haus
    _F('zurtuer', *zug((-3.3, -5.0, 1.35), (-3.0, -1.0, .95), (-1.0, -4.5, 1.35), (-.7, -.8, .98), 30, 3), puppen=[P(DU, -3, -1.0)])      # 07: mit DU zur Tuer
    _F('gegenoffen', *zug((2.3, -3.0, 1.6), (.2, -11, 1.75), (2.0, -3.9, 1.6), (.3, -11, 1.75), 32, 2), puppen=_li, z=dict(fenster=100))
    _F('lindnertuer', *zug((.9, -6.6, 1.5), (-1.3, -11, 1.15), (.5, -7.2, 1.45), (-1.3, -11, 1.15), 31, 2), puppen=[P((1.5, '#a884d0'), -1.6, -10.4)], z=dict(lindner=AUF))
    _F('ausfenster', *zug((1.35, -12.6, 1.6), (.7, 0, .9), (1.2, -12.2, 1.6), (.7, 0, .85), 30, 2), puppen=_du, z=dict(fenster=100))
    _F('fenster', *zug((2.0, -1.7, 1.62), (2.42, 3.4, 1.3), (2.15, -1.0, 1.62), (2.4, 3.4, 1.25), 28, 2))
    _F('laster', *zug((3.0, -4.6, 1.6), (22, -5.2, 1.7), (4.6, -4.7, 1.6), (22, -5.2, 1.75), 42, 2))
    _F('tonnen', *zug((-15.2, -5.4, 1.4), (-14.6, 0, 1.0), (-12.4, -5.4, 1.4), (-11.8, 0, 1.0), 30, 3), puppen=[P(DU, -13.5, -1.4)])
    _F('ampel', *zug((-16.9, -6.3, 1.5), (-12.4, -2.0, 1.45), (-16.4, -5.8, 1.45), (-12.4, -2.0, 1.45), 29, 2), puppen=[P(PAPA, -12.3, -2.0), P(DU, -13.9, -1.7)])
    _F('ampelgruen', *zug((-16.9, -6.3, 1.5), (-12.4, -2.0, 1.45), (-16.4, -5.8, 1.45), (-12.4, -2.0, 1.45), 29, 2), puppen=[P(PAPA, -12.3, -2.0), P(DU, -13.9, -1.7)], z=dict(ampel='gruen'))
if V == 'n':
    _F('umarmt', *zug((3.0, -3.3, 1.35), (.45, -.55, .98), (1.95, -2.35, 1.12), (.42, -.62, .9), 32, 2), puppen=[P(DU, .65, -.43), P((1.45, '#ef7d2e'), .19, -.81)], z=dict(haupt=AUF))      # 12 Schluss
if V in 'dn':
    _F('tuerauf', *zug((3.5, -3.5, 1.5), (.45, -.5, 1.12), (3.0, -3.0, 1.42), (.5, -.5, 1.12), 30, 2), puppen=[P(DU, .75, -1.0), P(PAPA, 0, .4)], z=dict(haupt=AUF))
    _F('innen', *zug((.12, 3.2, 1.52), (.2, -2, 1.08), (.12, 2.75, 1.48), (.2, -2, 1.08), 28, 2), puppen=[P(DU, .3, -1.0)], z=dict(haupt=AUF))
if V == 't':
    _F('laengs', *zug((6.4, -4.9, 1.85), (-8, -1.7, 1.15), (5.0, -4.7, 1.75), (-8, -1.7, 1.15), 30, 2), puppen=_reihe)
    _F('seite', *zug((3.4, -8.6, 1.6), (1.9, 0, 1.35), (-.4, -8.6, 1.6), (-1.9, 0, 1.35), 29, 3), puppen=_reihe)
if V == 'a':
    _F('tueren', *zug((14.6, -4.4, 1.55), (4.6, -1.05, 1.15), (13.0, -4.3, 1.5), (3.0, -1.0, 1.15), 66, 2), puppen=[P(PAPA, 7, -.1), P(PAPA, 0, -.1), P(PAPA, -7, -.1)])      # 12: offene Tueren, vorn gross
    _F('alle', *zug((13.0, -5.5, 2.5), (-9, -5.4, 1.0), (10.0, -5.5, 2.1), (-9, -5.4, 1.05), 29, 3), puppen=[P(PAPA, x, .1) for x in (7, 0, -7, -14)] + [P(PAPA, x, -11.1) for x in (7, -1.6, -7, -14)])
    _F('gegen', *zug((3.6, -2.6, 1.7), (-.4, -11, 1.75), (2.4, -2.9, 1.65), (-.6, -11, 1.7), 27, 2), puppen=_li, z=dict(fenster=100))
if V == 'd':
    _F('papa', *zug((.95, -2.2, 1.5), (.05, -.1, 1.38), (.75, -1.85, 1.5), (.05, -.1, 1.4), 33, 2), puppen=[P(PAPA, .02, -.12)], z=dict(haupt=AUF))      # 09: Papa nah in der offenen Tuer
if V == 'd':                                                                          # wie weit, von der anderen Seite: Mira vor DUs Tuer (08 Z13)
    _F('weits', *zug((-6.4, -9.2, 1.75), (.3, 0, 1.6), (-5.7, -8.3, 1.65), (.35, 0, 1.5), 31, 2), puppen=_du)
# ---- Kurzgeschichte Nummer 48 (k08, hochkant): Haustuer 47 = (0, 0), gegenueber die 48 = Tuer x -1.6, y -11. t: Haustuer steht offen; a: Abend, alle offen
if VIEW in 'ta' and any(_q.startswith('k8') for _q in (sys.argv[sys.argv.index('--fahrt') + 1].split(',') if '--fahrt' in sys.argv else [])):
    zustand(haupt=AUF, lindner=0, **({'nachbar': {k: 0 for k in TUER if k not in ((0, 1), (-1.6, -1))}} if VIEW == 'a' else {}))
    for _i, (_a, _za, _b, _zb, _li) in {'gasse': ((3.4, -5.6, 1.6), (-.6, 0, 1.55), (2.7, -4.9, 1.55), (-.3, 0, 1.5), 24), 'schild': ((-.55, -1.3, 1.62), (-.72, 0, 1.6), (-.62, -.95, 1.62), (-.72, 0, 1.6), 34),
            'gegen': ((.4, -1.6, 1.6), (-1.2, -11, 1.9), (.2, -2.4, 1.6), (-1.3, -11, 1.9), 30), 'wurst': ((.6, -4.6, 1.5), (-3.4, -10.2, 1.4), (.2, -5.2, 1.5), (-3.4, -10.2, 1.42), 29)}.items():
        fahrt('e18_strasse', 'k8%s_%s' % (VIEW, _i), [{'pos': _a, 'ziel': _za, 'linse': _li}, {'pos': _b, 'ziel': _zb, 'linse': _li}], flicken=1 if '--final' not in sys.argv else 4)
