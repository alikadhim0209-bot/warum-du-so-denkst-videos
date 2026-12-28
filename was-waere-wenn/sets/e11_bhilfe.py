"""Folge 11, Innenkulissen (Gruppe B): gemeinsame Helfer. Keine eigene Kulisse.

F(set, ansicht, id, stuetzen..., puppen=[...], ohne=[objekte]) legt die Fahrt <ansicht>_<id> an; ohne = fuer diese Fahrt unsichtbar (Wand, hinter der die Kamera steht; Licht und Schatten bleiben).
Mit E11_PROBE=<ordner> rechnet es statt der Fahrt nur Anfang, Mitte, Ende klein nach <ordner>/<set>_<ansicht>_<id>_<0..2>.png, stellt Testpuppen auf die Standorte
und schliesst die Loecher mit Probetueren (E11_EINS=1: nur das Mittelbild, E11_LEER=1: ohne Puppen, E11_PX: Breite, sonst 672).
Loecher fuer echte Tueren: 1,00 x 2,07 m, Wand 10 cm. E11_ZU=<namen,...|alle> baut dort feste, geschlossene Tueren ein (fuer Einstellungen, in denen eine Tuer nur Hintergrund ist)."""
from e10_g1hilfe import *
import bl
from e10_g1hilfe import puppe
from e10_g2hilfe import leihen                                      # noqa: F401
from e6_g2hilfe import quelle, eins, kopien                          # noqa: F401
kiste = _box0 = __import__('e7_g1hilfe')._box0

DU, NILS, MAMA, BRANDT, BECKER, BOTE = [(h, c) for h, c in ((1.45, '#2f8f8f'), (1.84, '#3a3f55'), (1.7, '#c2334d'), (1.86, '#4f6fa8'), (1.6, '#e2557a'), (1.82, '#d9a441'))]
PROBE = os.environ.get('E11_PROBE')
LB_, LH_ = 1.0, 2.07                                                # Loch fuer eine echte Tuer


def P(wer, x, y, z=0, art='steh'):
    return (x, y, z, wer[0], wer[1], art)


# ---------- Echte Stoffe (TEAM.md, 3D-Welten wie im Film, Punkte 4 und 5) ----------
def _rillen(m, skala, staerke, tiefe, rauh=.0):
    """Feine Rillen als Bump und leicht schwankende Rauheit auf ein bl.mat legen."""
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    if b is None or b.inputs['Normal'].is_linked:
        return
    tc, mp, n, bp = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'Mapping', 'TexNoise', 'Bump')]
    mp.name = 'rillen'
    mp.inputs['Scale'].default_value = skala if isinstance(skala, tuple) else (skala,) * 3
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 1, 2
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = staerke, tiefe
    L = nt.links.new
    L(tc.outputs['Object'], mp.inputs['Vector']); L(mp.outputs['Vector'], n.inputs['Vector']); L(n.outputs[0], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    if rauh:
        r = b.inputs['Roughness'].default_value
        q = nt.nodes.new('ShaderNodeMapRange')
        q.inputs['To Min'].default_value, q.inputs['To Max'].default_value = max(.08, r - rauh), min(1, r + rauh)
        L(n.outputs[0], q.inputs['Value']); L(q.outputs[0], b.inputs['Roughness'])


def stoffe():
    """Einmal vor dem Rendern (camera() ruft es auf): Metall matt, Holz mit Rillen laengs der langen Seite, Putz und Stoff rau."""
    holz = {}
    for (c, rough, metal, emit, *_r, wood), m in list(bl._mats.items()):
        if emit or m.get('stoff') or not m.use_nodes:
            continue
        m['stoff'] = 1
        b = m.node_tree.nodes.get('Principled BSDF')
        if metal > 0:
            b.inputs['Roughness'].default_value = max(rough, .4)
            _rillen(m, 45, .08, .002, .07)
        elif wood:
            _rillen(m, (2.5, 60, 60), .35, .004, .1)
            holz[m.name] = m
        elif rough >= .93:
            _rillen(m, 130, .4, .003)
        elif rough >= .8:
            _rillen(m, 38, .3, .004)
        elif rough >= .45:
            _rillen(m, 22, .06, .003, .06)
    V = {}
    for o in bpy.context.scene.objects:                             # Maserung laeuft laengs: Bretter, die hochkant oder quer stehen, bekommen eine gedrehte Fassung
        if o.type != 'MESH' or not o.data.materials:
            continue
        for i, m in enumerate(o.data.materials):
            if m is None or m.name not in holz:
                continue
            q = [max(p[k] for p in o.bound_box) - min(p[k] for p in o.bound_box) for k in range(3)]
            a = q.index(max(q))
            if a == 0 or q[a] < 1.3 * q[0]:
                continue
            if (m.name, a) not in V:
                w = m.copy()
                for n in w.node_tree.nodes:
                    if n.type == 'MAPPING':
                        g = tuple(n.inputs['Scale'].default_value)
                        n.inputs['Scale'].default_value = tuple(g[0] if k == a else g[1] for k in range(3))
                V[m.name, a] = w
            o.data.materials[i] = V[m.name, a]


def camera(*a, **k):
    stoffe()
    return bl.camera(*a, **k)


def lichtbahn(F_, dirn, laenge, c='#ffd9a0', k=.10):
    """Weiche Lichtbahn (Staub im Sonnenstrahl): F_ = [(p0, p1)] Kanten am Fenster, von dort laengs dirn. Durchsichtig, zaehlt nicht zur Geometrie der Fahrt."""
    m = bpy.data.materials.new('bahn')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    uv, sp, r, em, tr, mx, out, mu, wv = [nt.nodes.new('ShaderNode' + n) for n in ('UVMap', 'SeparateXYZ', 'ValToRGB', 'Emission', 'BsdfTransparent', 'MixShader', 'OutputMaterial', 'Math', 'ValToRGB')]
    em.inputs['Color'].default_value = rgb(c); em.inputs['Strength'].default_value = 1.0
    for q, st in ((r, ((0, 0), (.25, 1), (.75, 1), (1, 0))), (wv, ((0, k), (.7, k * .55), (1, 0)))):
        e = q.color_ramp.elements
        while len(e) < len(st):
            e.new(.5)
        for i, (p, w) in enumerate(st):
            e[i].position = p; e[i].color = (w, w, w, 1)
    mu.operation = 'MULTIPLY'
    L = nt.links.new
    L(uv.outputs[0], sp.inputs[0]); L(sp.outputs['X'], r.inputs['Fac']); L(sp.outputs['Y'], wv.inputs['Fac']); L(r.outputs[0], mu.inputs[0]); L(wv.outputs[0], mu.inputs[1]); L(mu.outputs[0], mx.inputs['Fac']); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0])
    d = Vector(dirn).normalized() * laenge
    O = []
    for p0, p1 in F_:
        me = bpy.data.meshes.new('bahn')
        a, b = Vector(p0), Vector(p1)
        me.from_pydata([a, b, b + d, a + d], [], [(0, 1, 2, 3)])
        u = me.uv_layers.new()
        for i, w in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))):
            u.data[i].uv = w
        o = bpy.data.objects.new('bahn', me)
        me.materials.append(m)
        bpy.context.scene.collection.objects.link(o)
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        O.append(o)
    return O


# ---------- Fahrten ----------
def kreis(cx, cy, r, a0, a1, z=1.35, zz=1.1, linse=29, n=7, zx=0, zy=0):
    """Bogen um (cx, cy), Winkel in Grad (0 = +x, 90 = +y), n Stuetzen."""
    return [((cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)), z), (cx + zx, cy + zy, zz), linse) for a in [a0 + (a1 - a0) * i / (n - 1) for i in range(n)]]


def zug(a, za, b, zb, linse, n=3, l2=None):
    """Gerade Fahrt von a nach b (Blick za nach zb) in n Stuetzen."""
    m = lambda p, q, u: tuple(round(s + (t - s) * u, 4) for s, t in zip(p, q))
    return [(m(a, b, i / (n - 1)), m(za, zb, i / (n - 1)), linse + ((l2 or linse) - linse) * i / (n - 1)) for i in range(n)]


def F(satz, v, id, *S, puppen=(), ohne=(), vorher=None, **k):
    """S: ((pos), (ziel), linse) je Stuetze. Name der Fahrt: <ansicht>_<id>."""
    id = v + '_' + id
    want = sys.argv[sys.argv.index('--fahrt') + 1]
    if want not in ('alle', 'neu') and id not in want.split(','):
        return
    final = '--final' in sys.argv
    if vorher:
        vorher()
    weg = [o for o in ohne if o.type != 'LIGHT' and o.visible_camera]
    for o in weg:
        o.visible_camera = False
    try:
        if not PROBE:
            return bl.fahrt(satz, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 9 if final else 2, 'samples': 6 if final else 3, **k})
        s = bpy.context.scene
        L = neu(lambda: [puppe(p) for p in puppen]) if puppen and not os.environ.get('E11_LEER') else []
        licht_durch(L)
        b = int(os.environ.get('E11_PX', 672))
        s.render.resolution_x, s.render.resolution_y = b, b * 9 // 16
        s.cycles.samples, s.render.use_persistent_data = 4, True
        s.render.image_settings.file_format = 'PNG'
        n = len(S)
        for i, u in enumerate((0, .5, 1)):
            if (os.environ.get('E11_EINS') or n == 1) and i != 1:
                continue
            a = u * (n - 1)
            j = min(int(a), max(0, n - 2))
            a -= j
            A, B = S[j], S[min(j + 1, n - 1)]
            c = camera([p + (q - p) * a for p, q in zip(A[0], B[0])], [p + (q - p) * a for p, q in zip(A[1], B[1])], A[2] + (B[2] - A[2]) * a)
            s.render.filepath = os.path.join(PROBE, '%s_%s_%d.png' % (satz, id, i))
            with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as sperre:
                fcntl.flock(sperre, fcntl.LOCK_EX)
                bpy.ops.render.render(write_still=True)
            bpy.data.objects.remove(c)
        for o in L:
            bpy.data.objects.remove(o)
        print('PROBE %s_%s' % (satz, id), flush=True)
    finally:
        for o in weg:
            o.visible_camera = True


# ---------- Gruppen ----------
G = {}


class grp:
    """with grp('r'): ... sammelt alles neu Gebaute in G['r']."""
    def __init__(self, *n):
        self.n = n

    def __enter__(self):
        self.a = set(o.name for o in bpy.data.objects)

    def __exit__(self, *e):
        L = [o for o in bpy.data.objects if o.name not in self.a]
        for n in self.n:
            G.setdefault(n, []).extend(L)


def gruppen(*n):
    return [o for q in n for o in G.get(q, [])]


# ---------- Waende ----------
def an_wand(achse, fest, nach):
    """Kisten auf einer Wand: f(u0, u1, d0, d1, z0, z1, material, rundung). u laengs der Wand, d = Abstand von der Wand in den Raum. achse x: Wand laeuft entlang x bei y = fest."""
    def f(u0, u1, d0, d1, z0, z1, m, bv=0.0, seg=2):
        a, b = fest + nach * d0, fest + nach * d1
        if achse == 'x':
            return box((u0 + u1) / 2, (a + b) / 2, z0, u1 - u0, abs(b - a), z1 - z0, m, bv, 0, seg)
        return box((a + b) / 2, (u0 + u1) / 2, z0, abs(b - a), u1 - u0, z1 - z0, m, bv, 0, seg)
    return f


def punkt(achse, fest, nach):
    return (lambda u, d, z: (u, fest + nach * d, z)) if achse == 'x' else (lambda u, d, z: (fest + nach * d, u, z))


def stuecke(a0, a1, loecher):
    """Freie Stuecke zwischen den Loechern (Mitte, Breite)."""
    L, c = [], a0
    for m, b in sorted(loecher):
        if m - b / 2 > c + .02:
            L.append((c, m - b / 2))
        c = m + b / 2
    if a1 > c + .02:
        L.append((c, a1))
    return L


def lochwand(achse, a0, a1, fest, nach, H, m, loecher=(), t=.1):
    """Wand mit Tuerloechern [(Mitte, Breite)], Raumseite bei fest, Raum liegt in Richtung nach, Wanddicke t dahinter."""
    wand(a0, a1, fest, H, m, [(q - b / 2, q + b / 2, 0, LH_) for q, b in loecher], t=-nach * t, achse=achse)


def streifen(achse, a0, a1, fest, nach, H, c='#f8cd97', bl_='#fff0d4', loecher=(), z0=1.0, schritt=.3, bluete=True):
    """Streifentapete mit Bluetchen ueber der Vertaefelung."""
    Q_ = punkt(achse, fest, nach)
    n = max(1, round((a1 - a0) / schritt))
    s = (a1 - a0) / n
    F_, T_ = [], []

    def boden(u):
        return LH_ + .02 if any(abs(u - q) < b / 2 + .03 for q, b in loecher) else z0
    for i in range(n):
        u0, u1 = a0 + i * s + .04, a0 + i * s + .17
        z = max(boden(u0), boden(u1))
        F_.append([Q_(u0, .002, z), Q_(u1, .002, z), Q_(u1, .002, H), Q_(u0, .002, H)])
        u = a0 + i * s + .235
        if bluete:
            for j in range(9):
                zz = z0 + .2 + j * .28 + (.14 if i % 2 else 0)
                if zz > boden(u) + .05 and zz < H - .1:
                    T_.append([Q_(u + math.cos(t) * .02 * (1 if k % 2 else .5), .003, zz + math.sin(t) * .02 * (1 if k % 2 else .5)) for k, t in enumerate([q / 10 * 6.283 for q in range(10)])])
    flaeche(F_, mat(c, .9))
    if T_:
        flaeche(T_, mat(bl_, .9))


def vertaefelung(achse, a0, a1, fest, nach, loecher=(), h=.95, w='#fbeed3', w2='#f3e0ba', feld=.43):
    """Holzvertaefelung mit Feldern, Leiste und Fussleiste zwischen den Tueren."""
    W_ = an_wand(achse, fest, nach)
    w, w2 = mat(w, .6), mat(w2, .6)
    for a, b in stuecke(a0, a1, loecher):
        W_(a, b, 0, .024, 0, h, w); W_(a, b, 0, .055, h, h + .05, w, .012); W_(a, b, 0, .045, 0, .13, w, .01)
        n = max(1, round((b - a) / feld))
        q = (b - a) / n
        for i in range(n):
            if q > .26:
                W_(a + i * q + .05, a + (i + 1) * q - .05, .02, .034, .2, h - .09, w2, .006); W_(a + i * q + .09, a + (i + 1) * q - .09, .02, .038, .24, h - .13, w, .005)


def stuck(achse, a0, a1, fest, nach, H, m='#fff3dc'):
    W_ = an_wand(achse, fest, nach)
    W_(a0, a1, 0, .07, H - .07, H, mat(m, .6), .014); W_(a0, a1, 0, .035, H - .12, H - .06, mat(m, .6), .01)


# ---------- feste Tueren (Hintergrund, Baumarkt, Probe) ----------
def tuer(stil='kassette', c='#8fbfd2', c2='#a8d0df', rahmen=LEISTE, offen=0, seite=1, griff=MESSING, leucht=0.0, sparsam=False, ohne_rahmen=False, nacht=False):
    """Tuer wie die der Engine: Rahmen aussen 1,00 x 2,07 m (7 cm breit, 10 cm tief, y 0..+.1), Blatt .86 x 2,0 m, 4 cm. Mitte der Schwelle im Ursprung, Schauseite -y.
    seite 1: Band rechts, Klinke links. offen: Grad (positiv: schwingt nach +y, weg vom Betrachter)."""
    w = M(rahmen) if not isinstance(rahmen, str) else mat(rahmen, .55)
    if not ohne_rahmen:
        for s in (-1, 1):
            box(s * .465, .05, 0, .07, .104, 2.07, w, .008)
            if not sparsam:
                box(s * .4365, .062, 0, .014, .03, 2.0, w, .003)
        box(0, .05, 2.0, .861, .104, .07, w, .008)
    m, m2 = mat(c, .5, noise=.03, noise_scale=2, wood=stil in ('latten', 'natur')), mat(c2, .5, wood=stil in ('natur',))
    br = mat(griff, .42, .75)

    def blatt():                                                    # Band im Ursprung, Blatt nach -x, Dicke y -.02..02
        seiten = (-1,) if sparsam else (-1, 1)
        W = .856

        def feld(x0, x1, z0, z1, tief=True):
            for s in seiten:
                box(-(x0 + x1) / 2, s * .02, z0, x1 - x0, .014, z1 - z0, m2, .006, seg=2)
                if tief:
                    box(-(x0 + x1) / 2, s * .0245, z0 + .04, x1 - x0 - .08, .012, z1 - z0 - .08, m, .005, seg=2)
        gl = verlauf([(0, '#c98a4c'), (.55, '#f6cf8c'), (1, '#d9a05c')], leucht) if leucht and stil == 'glas' else mat('#ffd694' if leucht else '#cfe6ec', .15, emit=leucht if leucht else .06)
        if stil == 'glas':                                          # Glasfelder mit Sprossen
            for a, b, z0, z1 in ((0, .12, .01, 1.99), (W - .12, W, .01, 1.99), (.12, W - .12, .01, .62), (.12, W - .12, 1.86, 1.99)):
                box(-(a + b) / 2, 0, z0, b - a, .04, z1 - z0, m, .004)
            box(-W / 2, 0, .62, W - .24, .012, 1.24, gl, 0)
            for z in (1.03, 1.445):
                box(-W / 2, 0, z - .014, W - .24, .034, .028, m, .005)
            box(-W / 2, 0, .62, .028, .034, 1.24, m, .005)
            feld(.16, W - .16, .14, .54)
        else:
            box(-W / 2, 0, .008, W, .04, 1.99, m, .006)
            if stil in ('kassette', 'natur'):
                feld(.11, W - .11, .16, .78); feld(.11, W - .11, .98, 1.86)
            elif stil == 'vier':
                for a, b in ((.1, .4), (W - .4, W - .1)):
                    feld(a, b, .16, .78); feld(a, b, .98, 1.86)
            elif stil == 'sechs':
                for a, b in ((.1, .4), (W - .4, W - .1)):
                    feld(a, b, .14, .62); feld(a, b, .74, 1.34); feld(a, b, 1.46, 1.88)
            elif stil == 'latten':
                for i in range(6):
                    for s in seiten:
                        box(-.02 - (i + .5) * (W - .04) / 6, s * .02, .03, (W - .04) / 6 - .012, .012, 1.94, m2, .005, seg=2)
                for z in (.25, 1.0, 1.72):
                    for s in seiten:
                        box(-W / 2, s * .03, z, W - .06, .018, .09, m, .006, seg=2)
            elif stil == 'streifen':
                for z in (.4, .8, 1.2, 1.6):
                    for s in seiten:
                        box(-W / 2, s * .0195, z, W - .02, .006, .012, mat('#d9dde2', .3, .6), 0)
            elif stil == 'bullauge':
                feld(.11, W - .11, .16, .9)
                for s in seiten:
                    cyl(-W / 2, s * .022, 1.5 - .008, .2, .016, m2, rot=(90, 0, 0), bevel=.004); cyl(-W / 2, s * .028, 1.5 - .008, .16, .016, gl, rot=(90, 0, 0))
            elif stil == 'fenster':
                feld(.11, W - .11, .16, .92)
                for s in seiten:
                    box(-W / 2, s * .021, 1.08, W - .26, .014, .76, m2, .006); box(-W / 2, s * .0255, 1.12, W - .34, .012, .68, gl, .003)
                    box(-W / 2, s * .032, 1.12, .022, .012, .68, m2, .004); box(-W / 2, s * .032, 1.45, W - .34, .012, .022, m2, .004)
            elif stil == 'bogen':
                for s in seiten:
                    for r, y, mm in ((.3, .02, m2), (.26, .0245, m)):
                        prism([(-r, 0), (r, 0)] + [(r * math.cos(t), .62 + (r + .0) * .55 * math.sin(t)) for t in [k / 14 * math.pi for k in range(15)]], .013, mm, (-W / 2, s * y, 1.0 + (.3 - r)), bevel=.003)
                feld(.13, W - .13, .16, .82)
            elif stil == 'herz':
                feld(.11, W - .11, .16, .78); feld(.11, W - .11, .98, 1.86)
                H_ = [(.11 * (16 * math.sin(t) ** 3) / 16, .11 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [k / 26 * 6.283 for k in range(26)]]
                for s in seiten:
                    prism(H_, .012, mat('#3a2430', .8), (-W / 2, s * .031, 1.5))
        x = -W + .06
        for s in seiten:
            box(x, s * .024, .92, .045, .01, .2, br, .004); tube([(x, s * .025, 1.03), (x, s * .075, 1.03), (x + .11, s * .078, 1.03)], .012, br)
            cyl(x, s * .03, .955, .007, .006, '#2a2430', rot=(90, 0, 0), seg=12)
        if not sparsam:
            for z in (.25, 1.0, 1.75):
                cyl(.004, 0, z, .012, .09, br, seg=12)
    bau(lambda: bau(blatt, .428, .03, 0, -offen), s=(1, 1, 1) if seite == 1 else (-1, 1, 1))


ZU = set(filter(None, os.environ.get('E11_ZU', '').split(',')))
OFFEN = set(filter(None, os.environ.get('E11_OFFEN', '').split(',')))   # Loecher, durch die Licht fallen soll (Tuer steht in dieser Einstellung offen): E11_OFFEN=nils,du | alle
RIEGEL_IMMER = False                                                 # nur e11_schnitt: Riegel auch hinter fest geschlossenen Tueren (von hinten gesehen waeren sie schwarz, dort sieht man sie nur von vorn)
LOCH = {}                                                            # Name -> (x, y, z, rot, farbe, farbe2, stil) der Loecher dieser Ansicht


def loch(name, x, y, rot, c='#7fa8c9', c2='#98bcd8', stil='kassette', z=0):
    """Merkt ein Tuerloch: Mitte der Schwelle, rot = Drehung der Schauseite (0: man schaut nach +y drauf). Bei Probe oder E11_ZU steht dort eine Tuer."""
    LOCH[name] = (x, y, z, rot, c, c2, stil)
    zu = PROBE or name in ZU or 'alle' in ZU or os.environ.get('E11_TUEREN')
    if (not zu or RIEGEL_IMMER) and name not in OFFEN and 'alle' not in OFFEN:                    # unsichtbarer Riegel: haelt das Licht auf wie die geschlossene Tuer der Engine (sonst liegt vor jeder Tuer ein Lichtfleck)
        def riegel():
            o = kiste(0, 0, .012, .99, .012, 2.05, mat('#d9c9a8', .9), 0); o.visible_camera = False
        bau(riegel, x, y, z, rot)
    if zu:
        with grp('probetuer'):
            bau(lambda: bau(lambda: tuer(stil, c, c2), 0, -.05), x, y, z, rot)


# ---------- Schnitt ----------
def schneiden(y0, m=SCHNITT, raus=()):
    """Alles vor y0 (y > y0) wegschneiden, Schnittflaechen schliessen. raus: Objekte, die ganz verschwinden, wenn sie angeschnitten sind."""
    bpy.context.view_layer.update()
    mm = mat(m, .8)
    rn = set(o.name for o in raus)
    for o in list(bpy.context.scene.objects):
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            continue
        if o.type == 'MESH':
            Y = [(o.matrix_world @ v.co).y for v in o.data.vertices]
            if not Y:
                continue
            lo, hi = min(Y), max(Y)
        else:
            Y = [(o.matrix_world @ Vector(c)).y for c in o.bound_box]
            lo, hi = min(Y), max(Y)
        if hi <= y0 + 1e-4:
            continue
        if lo >= y0 - 1e-3 or o.name in rn:
            bpy.data.objects.remove(o)
            continue
        if o.type != 'MESH':
            dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
            q = bpy.data.objects.new('cut', me)
            bpy.context.scene.collection.objects.link(q)
            q.matrix_world = o.matrix_world.copy()
            for a in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_camera'):
                setattr(q, a, getattr(o, a))
            bpy.data.objects.remove(o)
            o = q
        else:
            o.data = o.data.copy()
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.transform(o.matrix_world)
        r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, y0, 0), plane_no=(0, 1, 0), clear_outer=True)
        e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
        o.data.materials.append(mm)
        k = len(o.data.materials) - 1
        if e:
            try:
                for f in bmesh.ops.edgeloop_fill(bm, edges=e)['faces']:
                    f.material_index = k
                    f.smooth = False
            except Exception:
                pass
        bm.transform(o.matrix_world.inverted())
        bm.to_mesh(o.data)
        bm.free()


# ---------- Licht ----------
def dach(x0, x1, y0, y1, z):
    """Unsichtbares Dach: haelt Sonne und Mond ab (nur durchs Fenster), laesst das weiche Umgebungslicht durch."""
    o = kiste((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0, y1 - y0, .05, mat('#808080'), 0)
    o.visible_camera = o.visible_diffuse = o.visible_glossy = False
    return o


def spot(x, y, z, ziel, watt, c='#ffcf86', grad=60, weich=.5, r=.1):
    l = bpy.data.lights.new('sp', 'SPOT')
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = watt, rgb(c)[:3], math.radians(grad), weich, r
    o = bpy.data.objects.new('sp', l)
    o.location = (x, y, z)
    o.rotation_euler = (Vector(ziel) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def flaechenlicht(x, y, z, lx, lz, watt, c, ziel):
    """Rechteckiges Licht, z. B. vor einem Fenster, schaut zu ziel."""
    o = streifenlicht(x, y, z, lx, lz, watt, c, (0, 0, 0))
    o.rotation_euler = (Vector(ziel) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
    return o


# ---------- Kram ----------
def dunkler(c, k=.8):
    return '#%02x%02x%02x' % tuple(int(min(255, int(c[i:i + 2], 16) * k)) for i in (1, 3, 5))


def schuh(c='#3f7fb8', sohle='#fff3dc', stiefel=False, s=1.0):
    """Ein Schuh, Spitze nach -y, Mitte im Ursprung."""
    box(0, 0, 0, .085 * s, .25 * s, .022 * s, mat(sohle, .8), .01)
    ball(0, -.055 * s, .05 * s, .055 * s, mat(c, .6), scale=(.75, 1.25, .72), sub=3); ball(0, .05 * s, .062 * s, .06 * s, mat(c, .6), scale=(.68, 1.05, .85), sub=3)
    if stiefel:
        cyl(0, .055 * s, .05 * s, .044 * s, .2 * s, mat(c, .6), r2=.05 * s, seg=20); cyl(0, .055 * s, .235 * s, .053 * s, .02 * s, mat(sohle, .8), seg=20)
    else:
        for k in range(3):
            box(0, -.03 * s + k * .03 * s, .088 * s + k * .006 * s, .045 * s, .008 * s, .006 * s, mat(sohle, .8), .002)


def schuhpaar(c, x, y, z=0, rot=0, **k):
    for s in (-1, 1):
        bau(lambda: schuh(c, **k), x + math.cos(math.radians(rot)) * s * .056, y + math.sin(math.radians(rot)) * s * .056, z, rot + s * 3)


def karton(w=.5, d=.4, h=.38, offen=False, c='#c9965c', band=True, zeichen=None):
    """Umzugskarton, Schauseite -y, Mitte unten im Ursprung. zeichen: 0 Glas, 1 Pfeile, 2 Herz (Filzstift)."""
    m, i = mat(c, .95, noise=.07, noise_scale=8), mat(dunkler(c, .72), .95)
    if offen:
        for s in (-1, 1):
            box(s * (w / 2 - .006), 0, 0, .012, d, h, m, .003); box(0, s * (d / 2 - .006), 0, w, .012, h, m, .003)
        box(0, 0, .0, w - .01, d - .01, .02, i, 0)
        for s in (-1, 1):
            o = box(s * (w / 2 + .055), 0, h - .06, .012, d - .01, .16, m, .003); o.rotation_euler = (0, s * .95, 0)
            o = box(0, s * (d / 2 + .05), h - .055, w - .01, .012, .15, m, .003); o.rotation_euler = (-s * .9, 0, 0)
    else:
        box(0, 0, 0, w, d, h, m, .008); box(0, 0, h, w - .004, .006, .003, i, 0)
        if band:
            box(0, 0, h - .001, w + .002, .055, .004, mat('#e6c48c', .35), 0)
            for s in (-1, 1):
                box(s * (w / 2), 0, h - .09, .004, .055, .092, mat('#e6c48c', .35), 0)
    for s in (-1, 1):                                                 # Grifflöcher
        box(s * (w / 2), 0, h * .68, .006, .1, .032, i, .012)
    f, y = mat('#3a3f66', .9), -d / 2 - .003
    if zeichen == 0:
        prism([(-.045, .12), (.045, .12), (.03, .05), (-.03, .05)], .004, f, (w * .22, y, h * .2)); box(w * .22, y, h * .2, .01, .004, .06, f, 0); box(w * .22, y, h * .2 - .008, .06, .004, .01, f, 0)
    elif zeichen == 1:
        for q in (-.05, .05):
            box(w * .2 + q, y, h * .2, .014, .004, .08, f, 0); prism([(-.03, 0), (.03, 0), (0, .04)], .004, f, (w * .2 + q, y, h * .2 + .08))
        box(w * .2, y, h * .2 - .02, .16, .004, .01, f, 0)
    elif zeichen == 2:
        prism([(.05 * (16 * math.sin(t) ** 3) / 16, .05 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in [k / 22 * 6.283 for k in range(22)]], .004, mat('#d8432f', .9), (w * .22, y, h * .42))
    if zeichen is not None:
        for k in range(2):
            tube([(-w * .36 + i_ * .022, y, h * (.55 - k * .16) + .008 * math.sin(i_ * 2.1 + k)) for i_ in range(int(w * 15) - k * 3)], .004, f)


def fotokinder(w=.36, h=.28, art=0, rahmen='#b9783f'):
    """Gerahmtes Foto mit zwei Kinderumrissen (gross und klein), Mitte unten im Ursprung, Wand bei y 0, Schauseite -y."""
    box(0, -.014, 0, w, .028, h, mat(rahmen, .5, wood=True), .01); box(0, -.029, .025, w - .05, .004, h - .05, '#fff6e2', 0)
    a, b, z0 = w - .1, h - .1, .05
    him, bod, gr, kl = [('#bfe3f2', '#f3d08c', '#3f6f9f', '#d9624a'), ('#ffe2b0', '#7fb27a', '#3a5a4f', '#e0913c'), ('#cfdcf0', '#ffffff', '#7a4f8f', '#d8432f'), ('#f8c9a8', '#8a6f9a', '#4a3f66', '#c2567a'), ('#d6ecd8', '#5f9f6a', '#8a4b2d', '#3f7fb8')][art % 5]
    box(0, -.032, z0, a, .003, b, mat(him, .9), 0)
    y = -.036
    prism([(-a / 2, 0), (a / 2, 0), (a / 2, b * .2), (a * .1, b * .27), (-a / 2, b * .22)], .002, mat(bod, .9), (0, y, z0))

    def kind(x, hh, c, arm):
        r = hh * .17
        cyl(x, y - .003, z0 + b * .12 + hh - r - .0015, r, .003, mat(c, .9), rot=(90, 0, 0), seg=20)
        prism([(-hh * .13, 0), (-hh * .03, 0), (0, hh * .2), (hh * .03, 0), (hh * .13, 0), (hh * .15, hh * .62), (hh * .06, hh * .7), (-hh * .06, hh * .7), (-hh * .15, hh * .62)], .003, mat(c, .9), (x, y - .003, z0 + b * .12))
        for s, e in zip((-1, 1), arm):
            tube([(x + s * hh * .12, y - .003, z0 + b * .12 + hh * .58), (x + s * hh * .3, y - .003, z0 + b * .12 + hh * e)], hh * .035, mat(c, .9))
    if art % 5 == 0:                                                   # Strand: Welle, Sonne, winken
        prism([(-a / 2, b * .27), (a / 2, b * .3), (a / 2, b * .42), (-a / 2, b * .42)], .002, mat('#5fb0d0', .9), (0, y + .001, z0)); ball(a * .34, y, z0 + b * .82, b * .09, mat('#ffd76a', .9), scale=(1, .05, 1), sub=2)
        kind(-a * .16, b * .66, gr, (.3, .5)); kind(a * .1, b * .42, kl, (.62, .95))
    elif art % 5 == 1:                                                 # Baum und Schaukel
        box(-a * .33, y, z0 + b * .2, a * .05, .003, b * .5, '#7a4f2e', 0); ball(-a * .3, y, z0 + b * .78, b * .24, mat('#5a9a5a', .9), scale=(1.2, .02, .8), sub=2)
        for q in (-.03, .06):
            box(a * (.14 + q), y, z0 + b * .35, .003, .003, b * .62, '#7a4f2e', 0)
        kind(a * .15, b * .38, kl, (.8, .8)); kind(-a * .06, b * .62, gr, (.3, .55))
    elif art % 5 == 2:                                                 # Schneemann
        for r, z in ((.15, .24), (.11, .44), (.08, .59)):
            ball(a * .2, y - .002, z0 + b * z, b * r, mat('#fffaf4', .9), scale=(1, .03, 1), sub=2)
        prism([(0, -.006), (.03, 0), (0, .006)], .003, '#e8792e', (a * .21, y - .006, z0 + b * .59))
        kind(-a * .2, b * .64, gr, (.3, .5)); kind(-a * .0, b * .4, kl, (.4, .8))
        for i in range(9):
            ball(a * (-.45 + .11 * i), y, z0 + b * (.55 + .1 * (i * 3 % 4)), .004, '#ffffff', scale=(1, .3, 1), sub=1)
    elif art % 5 == 3:                                                 # Hand in Hand gegen die Sonne
        ball(0, y + .001, z0 + b * .42, b * .24, mat('#ffe9a8', .9), scale=(1, .02, 1), sub=2); kind(-a * .1, b * .7, gr, (.25, .3)); kind(a * .13, b * .46, kl, (.52, .3))
    else:                                                              # Kleines auf der Bank des Grossen: beide mit Holzboot
        kind(-a * .2, b * .66, gr, (.3, .42)); kind(a * .24, b * .44, kl, (.6, .35)); prism([(-.03, 0), (.03, 0), (.045, .02), (-.045, .02)], .003, '#c98746', (a * .03, y - .003, z0 + b * .3)); prism([(0, 0), (.03, 0), (0, .05)], .003, '#fffaf0', (a * .03, y - .003, z0 + b * .38))


def aussicht(x0, x1, y, z0, h, zeit='t', achse='x', nach=1):
    """Himmel, Huegel und Baumkronen als Tafeln hinter einem echten Fensterloch; nur fuer die Kamera. achse x: Tafel bei y, Blick nach +y (nach 1). achse y: Tafel bei x = y, Blick nach nach*x."""
    H_ = {'t': [(0, '#e4f4ff'), (1, '#86c8f4')], 'a': [(0, '#f4a86a'), (.35, '#c9789a'), (1, '#3f4a94')], 'n': [(0, '#4a5fb0'), (1, '#1c2a68')], 'g': [(0, '#ffd890'), (.45, '#ffb070'), (1, '#a88ab8')], 's': [(0, '#f2b98a'), (.3, '#a98aa8'), (1, '#55639c')], 'r': [(0, '#d5dce2'), (1, '#9fb0c0')]}[zeit]
    k = {'t': 1.0, 'a': .8, 'n': .7, 'g': 1.15, 's': .8, 'r': .95}[zeit]
    hu = {'t': ('#a8c9b0', '#7fa898', '#5f9a6a'), 'a': ('#7a6a9a', '#54528a', '#3a3f70'), 'n': ('#2f3f80', '#22306a', '#182352'), 'g': ('#d99a7a', '#a87a6a', '#7a6a5a'), 's': ('#7a7aa0', '#565c8a', '#3f4872'), 'r': ('#a9b8bd', '#87a09c', '#688a7a')}[zeit]
    T_ = lambda a, d, z: (a, y + d, z)
    L = neu(lambda: [box((x0 + x1) / 2, y + .5, z0, x1 - x0, .04, h, verlauf(H_, k), 0)] + [
        prism([(x0, z0), (x1, z0)] + [(x1 - (x1 - x0) * i / 24, z0 + h * (a + b * math.sin(i / 24 * f + p))) for i in range(25)], .02, mat(c, 1, emit=.45 if zeit != 'n' else .6), (0, y + .4 - .1 * j, 0)) for j, (c, a, b, f, p) in enumerate(((hu[0], .34, .04, 7, 1), (hu[1], .25, .035, 11, 3), (hu[2], .15, .03, 16, 5)))])
    r = random.Random(3)
    if zeit == 'n':
        L += neu(lambda: [ball(r.uniform(x0, x1), y + .44, z0 + h * r.uniform(.5, .98), r.uniform(.006, .014), mat('#ffffff', emit=2), sub=1) for i in range(40)])
    elif zeit == 't':
        L += neu(lambda: [ball(x0 + (x1 - x0) * (.2 + .055 * i), y + .42, z0 + h * (.72 + .025 * (i % 2)), .16, mat('#ffffff', emit=.8), scale=(1.3, .05, .7), sub=3) for i in range(5)])
    if achse == 'y':
        T = Matrix.Rotation(math.radians(-90 if nach > 0 else 90), 4, 'Z')                 # +y -> +x bzw. -x; Aufrufer rechnet x0, x1 in lokaler Richtung
        for o in L:
            o.matrix_basis = T @ o.matrix_basis
    return licht_egal(L)


def vorhang(x0, x1, z0, z1, m, falten=4, tiefe=.03, y=0):
    """Vorhang bei y, x0..x1."""
    return tuch(lambda u, q: (x0 + (x1 - x0) * u, y + math.sin(u * falten * 6.283) * tiefe * (1.15 - .3 * q), z0 + q * (z1 - z0)), falten * 9, 6, m)


def buecher(x0, x1, y, z, seed=1, tief=.15, h=.24, cols=('#d9624a', '#f2b63c', '#3f7fb8', '#5f9f7a', '#f3e6cc', '#7a5f9f', '#c98746', '#2f5f7a')):
    """Buchreihe, Ruecken nach -y."""
    r = random.Random(seed)
    x = x0
    while x < x1 - .02:
        b = min(r.uniform(.02, .045), x1 - x)
        hh, c = h * r.uniform(.74, 1), r.choice(cols)
        o = box(x + b / 2, y, z, b - .003, tief * r.uniform(.85, 1), hh, mat(c, .8), .004, seg=2)
        box(x + b / 2, y - tief / 2 - .001, z + hh * .75, b * .7, .004, hh * .06, mat('#fff3dc', .8), 0)
        x += b


def zimmerpflanze(h=.8, topf='#d9795c', blatt='#4f9a72', seed=1, art=0):
    """Topfpflanze mit gebogenen Blaettern. art 0: Bogenhanf/Schwert, 1: Monstera-artig rund."""
    r = random.Random(seed)
    cyl(0, 0, 0, .105, .2, mat(topf, .6), r2=.14, bevel=.01); cyl(0, 0, .185, .15, .03, mat(topf, .6), bevel=.008); cyl(0, 0, .19, .13, .01, mat('#5a3a28', 1))
    n = 11 if art == 0 else 9
    for i in range(n):
        a = i / n * 6.283 + r.uniform(-.25, .25)
        L = h * r.uniform(.65, 1)
        k = r.uniform(.12, .3) * h
        g = mat((blatt, dunkler(blatt, .85), dunkler(blatt, 1.12))[i % 3], .55, noise=.12)
        if art == 0:
            f = lambda u, q: (math.cos(a) * (.04 + k * q * q) - math.sin(a) * (u - .5) * .07 * math.sin(math.pi * min(.98, q * .86 + .12)) ** .6, math.sin(a) * (.04 + k * q * q) + math.cos(a) * (u - .5) * .07 * math.sin(math.pi * min(.98, q * .86 + .12)) ** .6, .2 + L * (q - .12 * q * q))
            tuch(f, 4, 9, g)
        else:
            tube([(0, 0, .2), (math.cos(a) * k * .5, math.sin(a) * k * .5, .2 + L * .5), (math.cos(a) * k, math.sin(a) * k, .2 + L * .8)], .007, g)
            o = ball(math.cos(a) * (k + .07), math.sin(a) * (k + .07), .2 + L * .82, .12, g, scale=(1, .8, .12), sub=3); o.rotation_euler = (0, r.uniform(.2, .7), a)


def lampenschirm(x, y, z, r=.13, h=.17, an=1.6, c='#f2c46a', fuss=.24, holz='#a5662f'):
    """Tischlampe, z = Standflaeche."""
    cyl(x, y, z, .07, .025, mat(holz, .5, wood=True), bevel=.008); ball(x, y, z + .07, .05, mat('#5f8fb0', .35), sub=3); cyl(x, y, z + .1, .011, fuss - .1, mat(MESSING, .3, .6))
    s = cyl(x, y, z + fuss, r, h, mat(c, .7, emit=an), r2=r * .62); cyl(x, y, z + fuss - .006, r * 1.01, .012, mat('#fff0c8', .6, emit=an * .6)); cyl(x, y, z + fuss + h - .004, r * .63, .01, mat(holz, .5))
    s.visible_shadow = False
    return s


def montage_info():
    return dict(LOCH)
