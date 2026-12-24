"""Folge 4, Teil C: Kulisse 'baeckerei' aus Folge 1 (Datei bleibt unveraendert), eigene Fahrten und das Extrabrett in sets/fahrten/e4c_baeckerei.py.
Beim Laden wird nur Platz geschaffen: schmales Brotregal rechts, Tafel an der rechten Wand, Kasse weiter rechts, in der Vitrine Brot statt Torten (die vierzehn Kuchen sollen die einzigen sein)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'baeckerei.py')).read()
for _a, _b in (
        ("render('baeckerei'", "render('e4c_baeckerei'"),
        ("BX, BW = 1.75, 3.3", "BX, BW = 2.8, 1.56"),
        ("enumerate((K[0], K[2], K[1], K[3]))", "enumerate((K[0], K[2]))"),
        ("BX - 1.23 + i * .82, Y - .03, 1.545", "BX - .38 + i * .76, Y - .03, 1.545"),
        ("enumerate(('0,40', '1,20', '0,55', '0,60'))", "enumerate(('0,40', '1,20'))"),
        ("preis(BX - 1.23 + i * .82", "preis(BX - .38 + i * .76"),
        ("BX - 1.38 + i * .43", "BX - .47 + i * .45"),
        ("for i in range(4):\n        placed(kasten, BX + .22", "for i in range(0):\n        placed(kasten, BX + .22"),
        ("laib, BX - 1.38 + i * .4", "laib, BX - .55 + i * .37"),
        ("for i in range(3):\n        placed(gugel", "for i in range(0):\n        placed(gugel"),
        ("placed(tafel, -.7, D / 2 - .03, 0, z=1.12)", "placed(tafel, W / 2 - .06, 1.45, -90, z=1.2)"),
        ("placed(lambda: torte(*t), vx0 + .3 + i * .5, TY - .06, i * 11, z=.365, s=1.08)", "placed(korb_mit([broetchen, croissant, PM, lambda: broetchen('#a8602c'), broetchen][i], 7), vx0 + .3 + i * .5, TY - .06, 0, z=.365, s=1.0)"),
        ("placed(schild, -1.05", "placed(schild, -1.62"),
        ("placed(kasse, TX0 + .52", "placed(kasse, TX0 + 1.75")):
    assert _s.count(_a) == (2 if 'render' in _a else 1), (_s.count(_a), _a)
    _s = _s.replace(_a, _b)
exec(compile(_s, 'baeckerei.py', 'exec'), globals())
