"""Folge 9, Kulissen Gruppe 2: gemeinsame Helfer (Schulhof, Klasse, Umkleide, Sportnacht, Aula, Markt). Keine eigene Kulisse.
Fahrten und Testpuppen (Q, P, E9_PROBE) kommen aus e9_g1hilfe."""
from e9_g1hilfe import *
import bl
from e5_winter import zustand, grenzen, drin, fort                            # noqa: F401
from e10_g2hilfe import leihen                                                 # noqa: F401
from e8_g1hilfe import netz as netz9, tupfen, linien                                    # noqa: F401
import e9_g1hilfe as _g1
box, haus, sonne = _g1.box, _g1.haus, _g1.sonne                                   # die Fassungen von Folge 9
STEHT = (None, 0)


def F9(satz, id, a, b, linse, weg=None, art=0, puppen=(), vorher=None, **k):
    """Eine Fahrt: von a auf b, weg Meter heran (art 0) oder nach rechts (art 1), None = steht."""
    S = [(a, b, linse)]
    if weg:
        S.append(((ran if art == 0 else quer)(a, b, weg), b, linse))
    Q(satz, id, *S, puppen=puppen, vorher=vorher, **k)


def zifferblatt(r, rahmen='#8a5a33', leuchtet=0.0):
    """Leeres Zifferblatt ohne Zeiger, Mitte im Ursprung, zeigt nach -y. Vorderflaeche bei y -.11."""
    t = min(.12, r * .3)
    cyl(0, 0, -t / 2, r * 1.12, t, mat(rahmen, .6), rot=(90, 0, 0), bevel=t * .25, seg=64)
    cyl(0, -t * .42, -t / 2, r, t, mat('#fff8e6', .7, emit=leuchtet), rot=(90, 0, 0), seg=64)
    for i in range(12):
        a = i * math.pi / 6
        L = r * (.2 if i % 3 == 0 else .12)
        o = box(math.sin(a) * r * .82, -t * .95, 0, r * (.07 if i % 3 == 0 else .045), t * .12, L, '#3b2b3a', 0)
        o.location.z = math.cos(a) * r * .82
        o.rotation_euler = (0, a, 0)


def ohne_schatten(objs):
    for o in objs:
        if o.type != 'LIGHT':
            o.visible_shadow = False
    return objs


def blaetter(P, cols=('#e8a53c', '#d9792e', '#c9552e', '#e9c04a'), s=.075, seed=4):
    """Einzelne Herbstblaetter auf dem Boden: P = [(x, y, z), ...]"""
    r = random.Random(seed)
    V = [[] for _ in cols]
    for x, y, z in P:
        a, q = r.uniform(0, 6.28), s * r.uniform(.7, 1.3)
        c, d = math.cos(a), math.sin(a)
        f = lambda u, v, h: (x + (u * c - v * d) * q, y + (u * d + v * c) * q, z + h * q)
        k = r.uniform(.05, .45)
        L = V[r.randrange(len(cols))]
        L.append([f(-1, 0, .06), f(-.15, -.55, k), f(1, 0, .1), f(-.1, 0, .02)])
        L.append([f(-1, 0, .06), f(-.1, 0, .02), f(1, 0, .1), f(-.15, .55, k * .8)])
    for c, L in zip(cols, V):
        if L:
            flaechen(L, mat(c, .8))


_LAUB = None


def baum9(x, y, h=5.0, s=1.6, cols=('#5fb53a', '#8ed04b', '#3d8f34'), kern=('#4f9e35', '#458f33'), dicht=1.8, blatt=.13, schatten=True):
    """Laubbaum mit echten Blaettern (Machart sportplatz)."""
    global _LAUB
    if _LAUB is None:
        _LAUB = leihen({**globals(), '_link': lk}, 'sportplatz', ['leafify'])['leafify']
    N = neu(lambda: bl.tree(x, y, h, random.choice(kern), s=s))
    K = [o for o in N if len(o.data.vertices) > 160 and o.dimensions.z > .6 and abs(o.dimensions.x - o.dimensions.z) < 1.2]
    N += neu(lambda: _LAUB(K, blatt, dicht, cols))
    if not schatten:
        ohne_schatten(N)
    return N


def fahrrad(x, y, rot, c, z=0):
    f = leihen(globals(), 'bushalt', ['bike'])['bike']
    return bau(lambda: f(0, 0, c, 0), x, y, z, rot)


def getrennt(alle, art=lambda w: w[0]):
    """Fahrten, die verschiedene Zustaende der Kulisse brauchen (art), nacheinander in eigenen Laeufen rechnen; 'alle' = die ganze Liste.
    Kommt nur zurueck, wenn alle verlangten Fahrten zum selben Zustand gehoeren. Gibt die Liste der Wuensche zurueck."""
    import subprocess
    if '--fahrt' not in sys.argv:
        return []
    i = sys.argv.index('--fahrt') + 1
    L = sys.argv[i].split(',')
    if L == ['alle']:
        L = list(alle)
        sys.argv[i] = ','.join(L)
    G = {}
    for w in L:
        G.setdefault(art(w), []).append(w)
    if len(G) < 2:
        return L
    for g in G.values():
        A = list(sys.argv)
        A[i] = ','.join(g)
        r = subprocess.run([sys.executable] + A).returncode
        if r:
            sys.exit(r)
    sys.exit(0)
