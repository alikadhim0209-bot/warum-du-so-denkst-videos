"""Folge 6, Helfer fuer die Innenkulissen: vorhandene Kulissen laden und an wenigen Stellen umbauen, ohne die Dateien anzufassen."""
import os, re, sys
_HIER = os.path.dirname(os.path.abspath(__file__))


def quelle(name, ersetzen=(), bis=None, ab=None):
    """Quelltext von sets/<name>.py; ersetzen = [(alt, neu), ...] (alt muss genau einmal vorkommen), alt als re.Pattern erlaubt."""
    s = open(os.path.join(_HIER, name + '.py')).read()
    if ab:
        s = s[s.index(ab):]
    if bis:
        s = s[:s.index(bis)]
    for a, b in ersetzen:
        n = len(a.findall(s)) if isinstance(a, re.Pattern) else s.count(a)
        assert n == 1, (name, n, a)
        s = a.sub(lambda m: b, s) if isinstance(a, re.Pattern) else s.replace(a, b)
    return s


def ansichten(alle):
    """Nur die mit --view verlangte Ansicht bauen."""
    if '--view' in sys.argv:
        v = sys.argv[sys.argv.index('--view') + 1]
        return [v] if v in alle else []
    return list(alle)


def licht_egal(L):
    """Objekte, die das Licht nicht beruehren (vierte Wand, Moebel hinter der Kamera)."""
    for o in L:
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return L


def eins(objs, name='eins'):
    """Viele Objekte zu einem einzigen Netz zusammenfassen (Modifikatoren angewandt, Materialien bleiben); die Einzelteile werden geloescht, Lampen auch."""
    import bpy
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    V, F, I, S, MA = [], [], [], [], []
    for o in objs:
        if o.type in ('MESH', 'CURVE', 'FONT'):
            e = o.evaluated_get(dg); me = e.to_mesh(); M_, n = o.matrix_world, len(V)
            V += [tuple(M_ @ v.co) for v in me.vertices]
            slot = []
            for s in o.material_slots:
                if s.material not in MA:
                    MA.append(s.material)
                slot.append(MA.index(s.material))
            for p in me.polygons:
                F.append([n + i for i in p.vertices]); S.append(p.use_smooth); I.append(slot[min(p.material_index, len(slot) - 1)] if slot else 0)
            e.to_mesh_clear()
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F)
    for m in MA:
        me.materials.append(m)
    me.polygons.foreach_set('material_index', I); me.polygons.foreach_set('use_smooth', S); me.update()
    q = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(q)
    for o in objs:
        bpy.data.objects.remove(o)
    return q


def kopien(vorlage, plaetze):
    """vorlage (Objekt) an jeder Stelle (x, y, z, Drehung in Grad) als verlinkte Kopie."""
    import bpy, math
    from mathutils import Matrix
    L = []
    for x, y, z, r in plaetze:
        o = vorlage.copy(); o.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(r), 4, 'Z'); bpy.context.scene.collection.objects.link(o); L.append(o)
    return L
