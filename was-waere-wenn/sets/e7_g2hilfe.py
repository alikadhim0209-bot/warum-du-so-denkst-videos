"""Folge 7, Gruppe 2: gemeinsame Helfer fuer e7_strasse, e7_tor, e7_markt, e7_flur, e7_baeckerei.
  quelle(datei, [(alt, neu), ...], bis)   Quelltext einer alten Kulisse laden, Stellen ersetzen (jede muss genau einmal vorkommen), ab "bis" abschneiden. Die alte Datei bleibt unveraendert.
  himmel([(stelle, farbe), ...], k)       Himmel mit beliebig vielen Stufen (0 = Horizont, 1 = oben), k = Umgebungslicht
  fahrten(name, {id: (stuetzen, puppen)}) rechnet die verlangten Fahrten.
Probe ohne Geometrie, mit Testfiguren (nie im fertigen Bild): E7_PROBE=<ordner> python3 sets/<name>.py --view a --fahrt t_tot      -> <ordner>/<name>_t_tot_0.png, _1.png
  E7_PROBE_LEER=1 laesst die Testfiguren weg, E7_PROBE_MASS=.33 ist die Groesse. puppen: (x, y, z, hoehe, blick, farbe[, sitzhoehe])"""
import bpy, math, os, sys
import bl
from bl import mat, box, ball, cyl, rgb, ROOT


def quelle(datei, ersetzen=(), bis=None):
    s = open(os.path.join(ROOT, 'sets', datei + '.py')).read()
    if bis:
        assert s.count(bis) >= 1, bis
        s = s[:s.index(bis)]
    for a, b in ersetzen:
        assert s.count(a) == 1, (s.count(a), a)
        s = s.replace(a, b)
    return s


def himmel(stufen, k=.7):
    bl._world(stufen[-1][1], stufen[0][1], k)
    for n in bpy.context.scene.world.node_tree.nodes:
        if n.type == 'VALTORGB':
            e = n.color_ramp.elements
            e[0].position, e[1].position = stufen[0][0], stufen[-1][0]
            for p, c in stufen[1:-1]:
                e.new(p).color = rgb(c)


def sonnen_weg():
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN']:
        bpy.data.objects.remove(o)


def kopie(objs, x, y, z=0, rot=0, sx=1, s=1):
    """Dieselbe Gruppe noch einmal hinstellen (gleiche Netze, sx=-1 spiegelt). objs muessen um (0, 0) gebaut sein."""
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (sx * s, s, s)
    bpy.context.scene.collection.objects.link(e)
    N, von = [], {}
    for o in objs:
        c = o.copy(); von[o] = c; N.append(c)
        c.hide_render = False
        bpy.context.scene.collection.objects.link(c)
    for o, c in von.items():
        c.parent = von.get(o.parent, e)
    return N


def verschmelzen(objs, einzeln=()):
    """Viele kleine Teile zu einem Netz je Gruppe zusammenlegen (die Teile verschwinden). Material aus "einzeln" bleibt ein eigenes Objekt. Gibt die neuen Objekte zurueck."""
    import numpy as np
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    G = {}
    for o in objs:
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            continue
        m = o.material_slots[0].material if o.material_slots else None
        e = o.evaluated_get(dg); me = e.to_mesh()
        if me is None or not len(me.vertices):
            continue
        n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v)
        M4 = np.array(o.matrix_world); v = v.reshape(-1, 3) @ M4[:3, :3].T + M4[:3, 3]
        L = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', L)
        s = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_start', s)
        g = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', g)
        w = np.empty(len(me.polygons), bool); me.polygons.foreach_get('use_smooth', w)
        G.setdefault(m if m in einzeln else None, []).append((v, L, g, w, m))
        e.to_mesh_clear()
    N = []
    for k, T in G.items():
        ms = list(dict.fromkeys(t[4] for t in T)); vo, V, LL, SS, WW, MM = 0, [], [], [], [], []
        for v, L, g, w, m in T:
            V.append(v); LL.append(L + vo); SS.append(g); WW.append(w); MM.append(np.full(len(g), ms.index(m), 'i4')); vo += len(v)
        V, LL, SS, WW, MM = (np.concatenate(q) for q in (V, LL, SS, WW, MM))
        me = bpy.data.meshes.new('v')
        me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel().astype('f4'))
        me.loops.add(len(LL)); me.loops.foreach_set('vertex_index', LL)
        me.polygons.add(len(SS)); me.polygons.foreach_set('loop_start', np.concatenate([[0], np.cumsum(SS)[:-1]]).astype('i4'))
        for m in ms:
            me.materials.append(m)
        me.polygons.foreach_set('use_smooth', WW); me.polygons.foreach_set('material_index', MM)
        me.update(calc_edges=True)
        o = bpy.data.objects.new('v', me); bpy.context.scene.collection.objects.link(o); N.append(o)
    weg = set(objs)
    bpy.data.batch_remove(ids=list(weg))
    return N


def _puppe(x, y, z, h, blick, farbe, sitz=None):
    kopf = .34
    if sitz is not None:
        z = z + sitz - .42 * h; box(x, y, z + .42 * h - .1, .5, .5, .1, '#333333', .02)
    cyl(x, y, z, .2, h - 2 * kopf + .05, mat(farbe), r2=.17)
    ball(x, y, z + h - kopf, kopf, mat('#ffffff'))
    a = math.radians(blick)
    ball(x + math.cos(a) * kopf, y + math.sin(a) * kopf, z + h - kopf, .09, mat('#d8432f'))


def fahrten(name, D, **k):
    """D: {id: ([(pos, ziel, linse), ...], [puppen], {weitere Angaben fuer fahrt, vorher=fn, nachher=fn})}"""
    w = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
    fin, probe = '--final' in sys.argv, os.environ.get('E7_PROBE')
    if os.environ.get('E7_BLEND'):                                           # Kulisse sichern, um Kameras schneller zu proben
        bpy.ops.wm.save_as_mainfile(filepath=os.environ['E7_BLEND'], compress=False)
    for id, (S, P, *R) in D.items():
        if 'alle' not in w and id not in w:
            continue
        R = dict(R[0]) if R else {}
        vor, nach = R.pop('vorher', None), R.pop('nachher', None)
        if vor:
            vor()
        St = [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S]
        if probe:
            alt = set(bpy.data.objects)
            if not os.environ.get('E7_PROBE_LEER'):
                for p in P:
                    _puppe(*p)
            sc = bpy.context.scene
            m = float(os.environ.get('E7_PROBE_MASS', .33)); bw, bh = int(960 * m) * 2, int(540 * m) * 2
            sc.render.resolution_x, sc.render.resolution_y, sc.cycles.samples = bw, bh, 5
            sc.cycles.use_adaptive_sampling = True
            sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGB'
            if 'exposure' in R:
                sc.view_settings.exposure = R['exposure']
            os.makedirs(probe, exist_ok=True)
            for i, q in enumerate(St):
                t = bl._stuetzbild(q, os.path.join(probe, '%s_%s_%d.png' % (name, id, i)), m, bw, bh)
                print('PROBE', id, i, t, flush=True)
            for o in set(bpy.data.objects) - alt:
                bpy.data.objects.remove(o)
        if not probe or os.environ.get('E7_BEIDES'):                         # E7_BEIDES=1: erst die Probe mit Testfiguren, dann die Fahrt selbst
            bl.fahrt(name, id, St, **{'flicken': 2 if fin else 0, 'samples': 5 if fin else 3, **k, **R})
        if nach:
            nach()
