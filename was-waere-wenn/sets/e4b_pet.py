"""Folge 4: Haus von Herrn Petersen aus sets/petersen.py, unveraendert, unter eigenem Namen, mit vier Zutaten:
Stuhl angeschoben oder beweglich, dicker Staub auf dem Koffer, Lampe ueber der Tuer aus. Fahrten: sets/fahrten/e4b_pet.py.
Erster Buchstabe der Fahrt: u = Kueche am Tag, DUs Stuhl angeschoben (S1_REIN) | w = Kueche im Epilog (Nacht, wie 'x': Koffer offen auf dem Schrank), Petersens Stuhl angeschoben | d = Eingang am Abend wie 'a', Lampe noch aus | b = dasselbe, Lampe an.
python3 sets/e4b_pet.py --view a --fahrt uk1,ufuss,ukof,ustaub,utas,uente [--final]   |   --view a --fahrt wfuss   |   --view b --fahrt dv1,dv2,dv3,dv4   (und einzeln: bv4)"""
import os, sys
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'petersen.py')
_q = open(_p, encoding='utf-8').read()
_v = (sys.argv[sys.argv.index('--fahrt') + 1] if '--fahrt' in sys.argv else 'u')[0]
_REIN, _RAUS = .68, .98                                                                                  # Abstand Stuhlmitte - Tischmitte: angeschoben, rausgezogen (= petersen.py)

_STAUB = '''
_koffer0 = koffer


def koffer():
    """wie im Original, obendrauf eine dicke graue Staubschicht, die ueber die Kante haengt"""
    _koffer0()
    rr_ = random.Random(5); N, wx = 64, .366
    h = [sum(a * math.sin(i / N * f * 6.283 + p) for a, f, p in ((.35, 3, .4), (.3, 7, 2.0), (.2, 13, 1.1), (.15, 23, .3))) for i in range(N + 1)]
    V, F = [], []
    for i in range(N + 1):
        x = -wx + 2 * wx * i / N; e = min(1, min(i, N - i) / 5) ** .5; tief = max(.004, .02 + .016 * h[i]); d = .024 * e + .004 + .005 * h[(i * 3) % N]
        for y, z in ((-.139, .515 - tief), (-.151, .519 - tief * .6), (-.150, .515), (-.132, .519 + d * .8), (-.09, .524 + d + .004 * h[(i * 5) % N]), (0, .524 + d + .006 * h[(i * 7) % N]), (.09, .522 + d), (.135, .515 + d * .6), (.146, .49), (.139, .47)):
            V.append((x + (rr_.random() - .5) * .004, y, z))
    for i in range(N):
        for j in range(9):
            a = i * 10 + j; F.append((a, a + 10, a + 11, a + 1))
    me = bpy.data.meshes.new('staub'); me.from_pydata(V, [], F); me.update()
    for f in me.polygons: f.use_smooth = True
    g = mat('#a29d97', 1, noise=.14, noise_scale=70, bump=.35); o = bpy.data.objects.new('staub', me); o.data.materials.append(g); bpy.context.scene.collection.objects.link(o)
    tube([(-.088, 0, .612), (-.05, 0, .621), (.05, 0, .621), (.088, 0, .612)], .0125, g)                  # auch auf dem Griff


'''


def _t(a, b):
    global _q
    assert _q.count(a) == 1, a
    _q = _q.replace(a, b)


if _v in 'uwdb':
    _t("NACHT = ART in 'nex'", "ART = {'u': 't', 'w': 'x', 'd': 'a', 'b': 'a'}[ART]\nNACHT = ART in 'nex'")
if _v == 'u':
    _t("TX - (.62 if ART == 'x' else .98), TY", "TX - %s, TY" % _REIN)
    _t("def kueche():\n", _STAUB.lstrip() + "def kueche():\n")
if _v == 'w':
    _t("gruppe(stuhl, TX + .98, TY", "gruppe(stuhl, TX + %s, TY" % _REIN)
if _v == 'd':
    _t("LAMPE = ART == 'e' or ART == 'a'", "LAMPE = False")
exec(compile(_q.replace("render('petersen'", "render('e4b_pet'"), _p, 'exec'))
