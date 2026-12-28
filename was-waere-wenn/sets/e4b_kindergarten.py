"""Folge 4, Teil B: Kindergarten aus sets/kindergarten.py, unveraendert, nur unter eigenem Namen,
damit die Fahrten von Folge 4 in sets/fahrten/e4b_kindergarten.py stehen. Aufruf wie jede Kulisse:
python3 sets/e4b_kindergarten.py --view a --fahrt alle [--final]"""
import os
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kindergarten.py')
exec(compile(open(_p, encoding='utf-8').read().replace("render('kindergarten'", "render('e4b_kindergarten'"), _p, 'exec'))
