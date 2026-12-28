"""Fahrten auf dem Marktplatz, Folge 13. zustand(uhr, t=Tuerwinkel, st=Stein 0/1, r=Riss 0..3, stuhl=True|False, gegen=Sonnenrichtung) aus sets/klomarkt.py.
Stehplaetze: DU (.05, 6.85), Buergermeister (-.95, 6.35), Schlange ab (.25, 5.75) siehe H.WEG in ep13-ein-klo/shots3d/_h.js. Puppen nur fuer die Probe."""
_D, _B, _G = '#1f7f78', '#2f4f7a', '#d9a05a'
_du, _bm = (.05, 6.85, 0, 1.58, 90, _D), (-.95, 6.35, 0, 1.62, 60, _B)
_r = [(.3 + .2 * i, 5.7 - .75 * i, 0, 1.6 + .05 * (i % 3), 95, _G) for i in range(8)]
F = {
    'h_gesicht': ([((1.62, 6.86, 1.34), (.10, 6.72, 1.20), 29), ((1.44, 6.88, 1.34), (.12, 6.74, 1.22), 29)], [_du, _bm] + _r, zustand(9)),        # DU von der Tuer aus, Schlange dahinter
    'h_faust': ([((-1.75, 5.45, 1.62), (.02, 7.45, 1.42), 30), ((-1.6, 5.6, 1.62), (.05, 7.45, 1.45), 30)], [_du], zustand(9)),                         # ueber die Schulter auf die Tuer
    'h_stein': ([((-.35, 6.3, 1.25), (.25, 7.7, 2.45), 32), ((-.25, 6.42, 1.25), (.3, 7.7, 2.52), 32)], [], zustand(9)),                              # Tuerstein und Riss von unten
    'h_bgm': ([((-.25, 4.75, 1.4), (-.62, 6.4, 1.2), 36), ((-.36, 4.9, 1.4), (-.68, 6.4, 1.24), 36)], [_du, _bm], zustand(9)),
    'h_zurueck': ([((-.45, 3.6, 1.75), (.0, 7.4, 1.35), 27), ((-.6, 1.2, 2.5), (.0, 7.4, 1.2), 27), ((-1.5, -3.2, 4.6), (.2, 5.5, .8), 25), ((-3.2, -7.8, 7.4), (.2, 2.6, .4), 24)], [_du, _bm] + _r, zustand(9)),  # von der Tuer ueber die ganze Schlange
    'h_becker': ([((-1.0, 6.95, 1.4), (.45, 5.5, 1.18), 32), ((-.86, 6.84, 1.4), (.45, 5.5, 1.2), 32)], [_du, _bm] + _r, zustand(9)),
}
F['x_auto'] = ([((5.6, -4.6, 1.7), (8.0, -1.3, .8), 30), ((5.2, -4.3, 1.7), (8.0, -1.3, .8), 30)], [], zustand(10, auto=True))         # Probe: Papas Auto
# Jeder Teil schreibt seine Fahrten in eine eigene Datei klomarkt_<teil>.py (F.update({...}), gleiche Schreibweise), damit sich niemand ueberschreibt
import os, sys, glob as _gl
for _p in sorted(_gl.glob(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'fahrten', 'klomarkt_*.py'))):
    exec(compile(open(_p).read(), _p, 'exec'), globals())
