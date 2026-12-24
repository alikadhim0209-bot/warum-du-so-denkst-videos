"""Folge 10, Gruppe 2: kleine Helfer fuer e10_kita und e10_see. Keine eigene Kulisse."""
import ast, os
from bl import ROOT


def leihen(g0, datei, namen, **extra):
    """Nur einzelne Funktionen und Konstanten aus einer alten Kulisse holen, ohne sie zu bauen. g0 = globals() des Aufrufers. Gibt ein dict zurueck; alle geholten Namen kennen einander."""
    g = dict(g0); g.update(extra)
    n = [n for n in ast.parse(open(os.path.join(ROOT, 'sets', datei + '.py')).read()).body
         if isinstance(n, ast.FunctionDef) and n.name in namen or isinstance(n, ast.Assign) and isinstance(n.targets[0], ast.Name) and n.targets[0].id in namen]
    fehlt = set(namen) - {getattr(q, 'name', None) or q.targets[0].id for q in n}
    assert not fehlt, fehlt
    exec(compile(ast.Module(n, []), datei, 'exec'), g)
    return {k: g[k] for k in namen}
