"""Fahrten im Flur, Folge 7 (nur Ansicht a, Tag). Diese Kopfzeilen gelten vor der Tabelle in ep07-zeitung/REGIE.md.
Aufruf: python3 sets/e7_flur.py --view a --fahrt reihe,spiegel,zurueck
Standorte, mit Testfiguren geprueft, alle blick 180, z 0: DU (-1.85, .1), MAMA (-1.0, .15), PAPA (-.2, .1), KRANZ (.7, .1), HUND (1.6, .05); wer noch ansteht: (2.5, .1), (3.4, .1), (4.2, .05), (5.0, .15) bis vors Tor.
Der Standspiegel ist nur bei "spiegel" ausgeblendet (die Kamera steht dort, wo sein Glas ist).
Abweichungen vom Plan: spiegel und zurueck stehen weiter vorn (y -.75 und -1.35), sonst verdeckt der Erste alle anderen."""
from e7_g2hilfe import fahrten
_leute = [(-1.85, .1, 0, 1.7, 180, '#1f7f78'), (-1.0, .15, 0, 1.72, 180, '#e0806a'), (-.2, .1, 0, 1.85, 180, '#c0563a'), (.7, .1, 0, 1.95, 180, '#8a6a4a'), (1.6, .05, 0, .5, 180, '#a87a4a'),
          (2.5, .1, 0, 1.6, 180, '#7fb0e0'), (3.4, .1, 0, 1.75, 180, '#c9a0d8'), (4.2, .05, 0, 1.6, 180, '#e8b050'), (5.0, .15, 0, 1.7, 180, '#7fb0e0')]


def _weg(v):
    def f():
        for o in SPIEGEL:
            o.hide_render = v
    return f


F = {'spiegel': ([((-3.08, -.75, 1.55), (.6, .75, 1.12), 25), ((-3.0, -.72, 1.54), (.6, .75, 1.12), 25)], _leute, {'vorher': _weg(True), 'nachher': _weg(False)}),
     'reihe': ([((-1.7, -2.5, 1.4), (-1.4, .2, 1.1), 28), ((-.2, -2.55, 1.38), (.1, .2, 1.05), 28), ((1.3, -2.5, 1.35), (1.6, .2, .95), 28)], _leute),
     'zurueck': ([((2.8, -1.35, 1.6), (-1.5, .1, 1.15), 28), ((2.5, -1.4, 1.6), (-1.5, .1, 1.15), 28)], _leute[:5])}
# ---------- Folge 9, Teil A (shots3d/04_kissen.js), ohne Standspiegel: vorn = die Kissenreihe entlang auf DU zu, seite = quer zur Reihe, ganze Figur mit Boden ----------
# spiegel_e9a: gleiche Kamera wie spiegel; bei allen e9a_-Fahrten steht im Wohnzimmer rechts eine Wand, sonst schaut dort das Gras von draussen durch
if any(_w.startswith('e9a_') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    box(3.32, 3.5, 0, .05, 3.6, 2.6, mat('#e9a860', .8), .005)
F['e9a_spiegel'] = (F['spiegel'][0], [], {'vorher': _weg(True), 'nachher': _weg(False)})
F['e9a_schraeg'] = ([((-2.55, -2.7, 1.75), (.0, .45, .55), 25), ((-2.4, -2.62, 1.7), (.0, .45, .55), 25)], [], {'vorher': _weg(True), 'nachher': _weg(False)})
F['e9a_vorn'] = ([((-2.95, -.95, 1.5), (-.2, .2, .62), 23), ((-2.8, -.9, 1.45), (-.2, .2, .62), 23)], [], {'vorher': _weg(True), 'nachher': _weg(False)})
F['e9a_seite'] = ([((-1.6, -2.95, 1.35), (-1.5, .3, .72), 28), ((0, -3.0, 1.35), (.1, .3, .72), 28), ((1.6, -2.95, 1.35), (1.6, .3, .72), 28)], [], {'vorher': _weg(True), 'nachher': _weg(False)})
fahrten('e7_flur', F)
