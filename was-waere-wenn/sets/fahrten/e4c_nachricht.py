"""Kamerafahrten 'Nachricht springt durch die Strasse' (Folge 4, Teil C, Kapitel 13). QUELLE = 'strasse', Ansicht a.
Ausstattung der Strasse kommt unveraendert aus sets/fahrten/strasse.py (Tagfassung 'sd': Gegenseite, weisse Linie, Laternen mit Pulli).
Gehweg hinten y 3.0..4.7 (z .14), Zaun y 5, Tonnen (5.0, 4.4), Tor x .75..2.45, Gehweg vorn y -5.2..-2.2 (z .14)."""
_FIN = '--final' in sys.argv
if ANSICHT == 'a':                                                      # Leitungsfassung laden, ohne ihre Fahrten zu rechnen
    _e4c_i = sys.argv.index('--fahrt') + 1; _e4c_alt = sys.argv[_e4c_i]; sys.argv[_e4c_i] = 'sdkeine'
    _p = os.path.join(ROOT, 'sets', 'fahrten', 'strasse.py')
    exec(compile(open(_p).read(), _p, 'exec'), globals())
    sys.argv[_e4c_i] = _e4c_alt


def L(id, *P, **k):
    fahrt('e4c_nachricht', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 2 if _FIN else 0, **k})


if ANSICHT == 'a':
    L('tonne', ((3.1, 1.5, 1.6), (4.45, 4.3, 1.22), 34))                                                       # Tonnen (steht)
    L('zaun', ((-1.75, 1.7, 1.62), (-.25, 4.9, 1.28), 34))                                                       # ueber den Zaun (steht)
    L('alle', ((-.4, -6.2, 1.95), (.5, 3, 1.6), 26), ((.3, -6.2, 1.95), (.7, 3, 1.6), 26))                       # ganze Strasse
