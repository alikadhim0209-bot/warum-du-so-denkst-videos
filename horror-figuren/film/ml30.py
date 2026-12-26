"""Fuehrt ein vorhandenes Werkzeug mit 30 statt 24 Bildern je Sekunde aus, ohne die gemeinsame Datei zu aendern: python3 film/ml30.py <plan|lippenpruefe|tonpruefe> <argumente>"""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); n = sys.argv[1]; p = f'{H}/{n}.py'; t = open(p).read(); sys.path.insert(0, H)
for a, b in {'plan': [('FPS = 24', 'FPS = 30')], 'lippenpruefe': [('t/24', 't/30'), ('.021)*24', '.017)*30'), ('b*24', 'b*30'), ('a - .021 <= t', 'a - .017 <= t')], 'tonpruefe': [('> 42', '> 33')]}[n]:
    assert a in t, a; t = t.replace(a, b)
sys.argv = [p, *sys.argv[2:]]; exec(compile(t, p, 'exec'), {'__name__': '__main__', '__file__': p})
