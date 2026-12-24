"""Folge 4, Teil B: Strasse der Leitung (sets/strasse.py, unveraendert) unter eigenem Namen, damit die Fahrten se* in sets/fahrten/e4b_strasse.py stehen.
python3 sets/e4b_strasse.py --view a --fahrt sea,seb [--final]   (Kennungen einzeln nennen)"""
import os
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strasse.py')
_t = open(_p, encoding='utf-8').read()
assert "render('strasse', 'a'" in _t
exec(compile(_t.replace("render('strasse'", "render('e4b_strasse'"), _p, 'exec'))
