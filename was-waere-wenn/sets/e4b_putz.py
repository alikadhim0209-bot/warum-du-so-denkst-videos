"""Folge 4, Teil B, Kapitel "putzplan": dieselbe Strasse wie sets/e4b_strasse.py (Frau Zoellners Haus und Zaun, Reihenhaus), unveraendert unter eigenem Namen,
damit die Fahrten pu* in sets/fahrten/e4b_putz.py stehen. python3 sets/e4b_putz.py --view a --fahrt puz,pus [--final]   (Kennungen einzeln nennen)"""
import os
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strasse.py')
_t = open(_p, encoding='utf-8').read()
assert "render('strasse', 'a'" in _t
exec(compile(_t.replace("render('strasse'", "render('e4b_putz'"), _p, 'exec'))
