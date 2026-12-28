"""Kabine mit Türzone. Meter. Tür-Innenseite x = 0, Kabine x < 0, draussen x > 0, y nach vorn, z oben."""
from kern import *
import kern as K, bpy, bmesh
from mathutils import Vector, Matrix
V = lambda *a: Vector(a)
def st(a, b, x): u = min(1, max(0, (x-a)/(b-a))); return u*u*(3-2*u)
def bow(z): return -((z-.95)**2)/6.2                                 # Rumpfwoelbung
HB, Z0, Z1, RAD = .53, .035, 1.88, .17                                 # halbe Türbreite, Unter- und Oberkante, Eckradius
def zproben(g=0.):
    a = np.linspace(0, math.pi/2, 9); u = Z0-g+RAD*(1-np.cos(a)); o = Z1+g-RAD*(1-np.cos(a[::-1])); return np.concatenate([u, np.linspace(Z0-g+RAD, Z1+g-RAD, 14)[1:-1], o])
def halb(z, g=0.):
    if z < Z0-g-1e-9 or z > Z1+g+1e-9: return 0.
    d = max(0, (Z0-g+RAD)-z, z-(Z1+g-RAD)); return HB+g-RAD+math.sqrt(max(0, RAD*RAD-d*d))
def normal(o, dist=2e-4): b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=dist); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return o
def glaetten(o, w=35): e = o.modifiers.new('kanten', 'EDGE_SPLIT'); e.split_angle = math.radians(w); return o
def verbinden(T, name):
    e = [mesh(o) for o in T]
    with bpy.context.temp_override(active_object=e[0], object=e[0], selected_objects=e, selected_editable_objects=e): bpy.ops.object.join()
    a = e[0]; a.data.transform(a.matrix_world); a.matrix_world = Matrix.Identity(4); a.name = name; return a
def loft(S, m, name='loft', yk=6, nur=False):
    """Körper aus Schnitten [(x, Zuwachs)], x von innen nach aussen; Kappen aus waagerechten Streifen, folgt der Woelbung"""
    v = []; f = []; Q = [zproben(g) for _, g in S]; n = len(Q[0]); a0 = 0 if nur else -yk; W = yk-a0+1; I = lambda s, k, j: s*n*W+k*W+j
    for (x, g), Z in zip(S, Q):
        for z in Z: h = halb(z, g); v += [(x+bow(z), h*(j+a0)/yk, z) for j in range(W)]
    for s in (0, len(S)-1):
        for k in range(n-1): f += [(I(s, k, j), I(s, k, j+1), I(s, k+1, j+1), I(s, k+1, j)) for j in range(W-1)]
    for s in range(len(S)-1):
        for k in range(n-1): f += [(I(s, k, j), I(s+1, k, j), I(s+1, k+1, j), I(s, k+1, j)) for j in (0, W-1)]
        for j in range(W-1): f += [(I(s, k, j), I(s, k, j+1), I(s+1, k, j+1), I(s+1, k, j)) for k in (0, n-1)]
    return normal(K._mesh(name, v, f, m))
def rand(g, x, r, m, name='rand', platt=1.):
    """umlaufender Schlauch (Dichtung) auf der Kontur"""
    Z = zproben(g); P = [np.array(p) for p in [(x+bow(z), halb(z, g), z) for z in Z]+[(x+bow(z), -halb(z, g), z) for z in Z[::-1]]]; Q = [P[0]]
    for p in P[1:]:
        if np.linalg.norm(p-Q[-1]) > .004: Q.append(p)
    if np.linalg.norm(Q[0]-Q[-1]) < .004: Q.pop()
    n = len(Q); v = []; f = []; c = 14
    for i, p in enumerate(Q):
        t = Q[(i+1) % n]-Q[i-1]; t /= np.linalg.norm(t); ax = np.array([1., 0, 0]); q = np.cross(t, ax); q /= np.linalg.norm(q); v += [p+ax*r*platt*math.cos(a)+q*r*math.sin(a) for a in np.linspace(0, 2*math.pi, c, endpoint=False)]
    for i in range(n): f += [(i*c+j, i*c+(j+1) % c, ((i+1) % n)*c+(j+1) % c, ((i+1) % n)*c+j) for j in range(c)]
    return normal(K._mesh(name, v, f, m), 1e-6)
# ------------------------------------------------------------ Stoffe
def _nt(m): return m.node_tree.nodes, m.node_tree.links.new, next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
def verkleidung(): return mat('verkleidung', '#ded9cf', .46, relief=.10, korn=420, fleck=.10, lack=.08)
def tuerlack(): return mat('tuerlack', '#ebe7de', .34, relief=.05, korn=300, lack=.25, fleck=.05)
def teppich(): return mat('teppich', '#26384f', .95, relief=1., korn=190, fleck=.35, fleck_farbe='#1b2a3e')
def sitzstoff(): return mat('sitzstoff', '#2d5a78', .9, relief=.8, korn=260, fleck=.25, fleck_farbe='#244a66')
def petrol(): return mat('petrol', '#1d7f86', .5, lack=.2, relief=.05, korn=200)
def dichtgummi(): return mat('dichtgummi', '#2b2d31', .55, relief=.12, korn=160, lack=.15)
def chrom(): return mat('griffmetall', '#c3c8cc', .27, 1., relief=.05, korn=300)
def rahmenmat(): return mat('rahmen', '#b9bdbd', .35, .6)
def leuchte(name, farbe, k): return mat(name, farbe, leucht=k)
def glasig(name='glasig', ton='#bfe6f5', deck=.10, kante=.55, hell=.35):
    """durchsichtige Huelle: Kanten hell, Flaechen fast frei (kein Brechen, billig)"""
    if name in K._M: return K._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; n = nt.nodes; L = nt.links.new; n.clear(); o = n.new('ShaderNodeOutputMaterial'); t = n.new('ShaderNodeBsdfTransparent'); e = n.new('ShaderNodeBsdfPrincipled'); e.inputs['Base Color'].default_value = (*rgb(ton), 1); e.inputs['Roughness'].default_value = .15; e.inputs['Emission Color'].default_value = (*rgb(ton), 1); e.inputs['Emission Strength'].default_value = hell
    w = n.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .35; r = n.new('ShaderNodeMapRange'); r.inputs[3].default_value = deck; r.inputs[4].default_value = kante; x = n.new('ShaderNodeMixShader'); L(w.outputs['Facing'], r.inputs[0]); L(r.outputs[0], x.inputs[0]); L(t.outputs[0], x.inputs[1]); L(e.outputs[0], x.inputs[2]); L(x.outputs[0], o.inputs[0]); K._M[name] = m; return m
# ------------------------------------------------------------ Tür
GX, GZ, GR = -.135, 1.08, .0165                                       # Griffstange: Achse, Höhe, Radius
def griff():
    m = chrom(); e = .034; w = np.linspace(0, math.pi/2, 7)
    ecke = lambda s: [(GX+e*(1-math.sin(a)), s*(.208-e*(1-math.cos(a))), GZ) for a in w]              # aus einem Stück gebogen: Arm, Bogen, Stange, Bogen, Arm
    T = [schlauch([(-.03, -.208, GZ), (-.065, -.208, GZ)]+ecke(-1)+[(GX, y, GZ) for y in np.linspace(-.15, .15, 7)]+ecke(1)[::-1]+[(-.065, .208, GZ), (-.03, .208, GZ)], GR, m, name='griffstange')]
    for s in (-1, 1): T.append(zyl(.031, .014, (bow(GZ)-.005, s*.208, GZ), m, 'x', .004, 48, 'rosette'))
    return T
def tuer(D=.17, keil=.05, glas=False, fenster=True, griff_=True):
    """Stöpseltür: innen (x = 0) größer als aussen (x = D). Schichten: Verkleidung, Dämmung, Aussenhaut, Dichtung"""
    g = lambda x: keil*(1-2*x/D)
    if glas: k = glasig('tuerkante', '#e9fbff', .7, .95); T = [loft([(0, g(0)), (D, g(D))], glasig('tuerglas', '#cfeefb', .012, .10, .15), 'tuer'), rand(g(0), .0, .011, k, 'kante'), rand(g(D), D, .009, k, 'kante')]
    else: s = .026; T = [glaetten(loft([(0, g(0)-.012), (.006, g(.006)), (s, g(s))], tuerlack(), 'innenhaut')), glaetten(loft([(D-.018, g(D-.018)), (D, g(D))], mat('aussenhaut', '#dfe5e8', .3, .35, lack=.4), 'aussenhaut')), glaetten(loft([(s, g(s)-.001), (D-.018, g(D-.018)-.001)], mat('daemmung', '#dcb65a', .92, relief=1., korn=26, fleck=.45, fleck_farbe='#b88f3a'), 'daemmung'))]
    T.append(rand(g(D*.5)+.004, D*.5, .017, dichtgummi(), 'dichtung'))
    if fenster: T.append(fensterring(bow(1.50)-.004, 1.50))
    if griff_: T += griff()
    if fenster and not glas:           # Innenverkleidung: Sockelkasten, Griffmulde, Zierfuge, Schrauben
        k = box((.055, .86, .46), (-.018+bow(.38), 0, .39), mat('sockel', '#cdc8bd', .42, relief=.08, korn=300, lack=.1), .035, 'sockel'); k.rotation_euler.y = -.16; T.append(k); q = box((.012, .60, .20), (bow(GZ)-.001, 0, GZ), petrol(), .03, 'griffmulde'); T.append(q); T.append(rand(-.055, -.001, .0035, rahmenmat(), 'zierfuge'))
        for z in (.75, 1.33, 1.72): T += [zyl(.009, .004, (bow(z)-.001, s*(.50 if z < 1.6 else .44), z), chrom(), 'x', .001, 20, 'schraube') for s in (-1, 1)]
    return T
def fensterring(x, z, b=.105, h=.135):
    """kleines Fenster: gerundeter Rahmen und dunkles Glas mit Nachthimmel"""
    P = lambda k, X: [(X, k*b*np.sign(math.cos(a))*abs(math.cos(a))**.55, z+(h+(k-1)*b)*np.sign(math.sin(a))*abs(math.sin(a))**.55) for a in np.linspace(0, 2*math.pi, 56, endpoint=False)]
    P0 = P; P = lambda k, X: [(a+bow(c)-bow(z), b_, c) for a, b_, c in P0(k, X)]              # folgt der Wölbung der Wand
    v = sum([P(1.34, x), P(1.30, x-.012), P(1.16, x-.016), P(1.02, x-.004), P(1., x+.012)], []); f = [(i*56+j, i*56+(j+1) % 56, (i+1)*56+(j+1) % 56, (i+1)*56+j) for i in range(4) for j in range(56)]
    o = K._mesh('fensterrahmen', v, f, tuerlack()); s = K._mesh('scheibe', P(1.01, x-.002), [tuple(range(56))], nachtscheibe()); s.parent = o; return o
def nachtscheibe():
    """Blick aus dem Fenster: Sterne oben, mondhelle Wolken unten"""
    if 'nachtscheibe' in K._M: return K._M['nachtscheibe']
    m = mat('nachtscheibe', '#050914', .08, lack=1.); n, L, p = _nt(m); g = n.new('ShaderNodeNewGeometry'); s = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); mp = n.new('ShaderNodeMapping'); L(g.outputs['Position'], mp.inputs[0]); mp.name = 'zug'
    nz = n.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 4; L(mp.outputs[0], nz.inputs['Vector']); a = n.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .16; a.inputs[2].default_value = 1.36; L(nz.outputs[0], a.inputs[0]); d = n.new('ShaderNodeMath'); d.operation = 'SUBTRACT'; L(a.outputs[0], d.inputs[0]); L(s.outputs[2], d.inputs[1]); r = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.03; mr.inputs[2].default_value = .07; L(d.outputs[0], mr.inputs[0]); L(mr.outputs[0], r.inputs[0]); e = r.color_ramp.elements; e[0].color = (*rgb('#0c1a3a'), 1); e[1].color = (*rgb('#8fa9d0'), 1); q = e.new(.35); q.color = (*rgb('#c9dbf5'), 1)
    vo = n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 60; L(g.outputs['Position'], vo.inputs['Vector']); lt = n.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = .10; L(vo.outputs['Distance'], lt.inputs[0]); ad = n.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'ADD'; ad.inputs[0].default_value = 1; L(r.outputs[0], ad.inputs[6]); L(lt.outputs[0], ad.inputs[7]); L(ad.outputs[2], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .9; return m
# ------------------------------------------------------------ Kabine
YH, YV, XG, ZO = -6.2, 1.30, -3.40, 2.0
def rumpfwand(D=.17, keil=.05, m=None, y0=-1.15, y1=YV, spalt=.012, nur=False):
    """Wand mit keilförmigem Türausschnitt, zwei geschlossene Hälften"""
    g = lambda x: keil*(1-2*x/D)+spalt; m = m or verkleidung(); O = []
    zz = np.unique(np.concatenate([[0.], zproben(g(0)), zproben(g(D)), [Z1+g(0)+1e-4, ZO]]).round(5)); zz = zz[zz >= 0]; n = len(zz)
    for s, Y in (((1, y1),) if nur else ((-1, -y0), (1, y1))):
        v = []; f = []
        for z in zz: hi, ha, b = halb(z, g(0)), halb(z, g(D)), bow(z); v += [(b, s*hi, z), (b, s*(hi+Y)/2, z), (b, s*Y, z), (b+D, s*Y, z), (b+D, s*ha, z)]
        for k in range(n-1): f += [(k*5+a, k*5+(a+1) % 5, (k+1)*5+(a+1) % 5, (k+1)*5+a) for a in range(5)]
        f += [(0, 1, 2, 3, 4), tuple((n-1)*5+a for a in (4, 3, 2, 1, 0))]; O.append(glaetten(normal(K._mesh('wand', v, f, m), 1e-6)))
    return O
def sitz():
    """ein Sitz, blickt nach +y, Ursprung am Boden unter der Sitzmitte"""
    s = sitzstoff(); ge = mat('gestell', '#6d747b', .4, .8); T = [box((.47, .48, .13), (0, .02, .385), s, .05, 'polster'), box((.46, .13, .66), (0, -.27, .80), s, .055, 'lehne'), box((.30, .10, .17), (0, -.265, 1.19), petrol(), .045, 'kopfstuetze'), box((.44, .05, .60), (0, -.335, .80), mat('schale', '#3c4650', .45), .02, 'schale'), box((.40, .36, .05), (0, 0, .30), ge, .01, 'gestell')]
    for a in (-1, 1): T += [box((.05, .40, .035), (a*.262, -.04, .62), mat('armlehne', '#4a535c', .5), .014, 'armlehne'), box((.035, .035, .30), (a*.262, -.20, .47), ge, .008, 'stuetze'), box((.03, .05, .28), (a*.17, .05, .14), ge, .008, 'bein')]
    return verbinden(T, 'sitz')
def tuch(b=.27, h=.23):
    """Kopfstützentuch, hängt vorn und hinten über der Kopfstütze"""
    P = [(.066, -h), (.069, -h*.5), (.066, -.02), (.044, .010), (0, .016), (-.044, .010), (-.066, -.02), (-.071, -h*.35)]; return flaeche(lambda u, v: ((u-.5)*b, *[float(np.interp(v*7, range(8), [p[i] for p in P])) for i in (0, 1)]), 12, 24, mat('tuch', '#eef0ee', .85, relief=.3, korn=500), 'tuch')
SX = (-.42, -.93, -1.44, -2.0, -2.51, -3.02); SY = (-1.85, -2.67, -3.49, -4.31, -5.13)
def sitze(reihen=5):
    a = sitz(); me = a.data; bpy.data.objects.remove(a); O = []; TT = []
    for y in SY[:reihen]:
        for x in SX: o = bpy.data.objects.new('sitz', me); bpy.context.scene.collection.objects.link(o); o.location = (x, y, 0); O.append(o); q = tuch(); q.location = (x, y-.262, 1.283); TT.append(q)
    return O, TT
def vorhang(x0, x1, y, t, wind=1.):
    n, k = 120, 14; L = x1-x0
    o = flaeche(lambda u, v: (x0+L*u+.01*math.sin(u*50), y+(.018+.035*v)*math.sin(u*L*52+.8*math.sin(u*9))+.01*math.sin(u*23), 2.0-1.93*v), n, k, mat('vorhang', '#1f6f7c', .85, relief=.5, korn=300, fleck=.15), 'vorhang'); o.shape_key_add(name='B'); s = o.shape_key_add(name='w'); s.slider_min = -1
    for i, p in enumerate(s.data): u, v = (i % n)/(n-1), (i//n)/(k-1); p.co.y -= .045*wind*v*v*(1+math.sin(u*5+1)); p.co.x += .02*wind*v*v
    for f in range(1, t.N+4, 3): s.value = .5+.45*math.sin(f/FPS*2.6)+.18*math.sin(f/FPS*7.1); s.keyframe_insert('value', frame=f)
    return o
def wc(an=1.):
    """kleine Falttür mit leuchtendem Männchen, in der vorderen Trennwand"""
    x0, x1, y = -1.05, -.36, YV-.02; m = mat('falttuer', '#cfcac0', .4, lack=.15, relief=.06, korn=300); T = []; w = (x1-x0)/2
    for i in (0, 1): p = box((w-.008, .03, 1.86), (x0+w*(i+.5), y-.012, .97), m, .008, 'faltblatt'); p.rotation_euler.z = (-1, 1)[i]*.10; T.append(p)
    for q in (x0-.03, x1+.03): T.append(box((.045, .07, 1.98), (q, y-.01, 1.0), rahmenmat(), .008, 'pfosten'))
    T += [box((x1-x0+.105, .07, .045), ((x0+x1)/2, y-.01, 1.965), rahmenmat(), .008, 'sturz'), box((.10, .02, .025), (x1-.10, y-.055, 1.02), chrom(), .006, 'knauf')]
    cx, cz = (x0+x1)/2-.17, 1.60; yy = y-.0635; T.append(box((.19, .016, .25), (cx, y-.052, cz), mat('schild', '#123f7a', .3, leucht=.35*an), .012, 'schild')); L = leuchte('maennchen', '#ffffff', 2.4*an); T.append(zyl(.021, .006, (cx, yy, cz+.078), L, 'y', .001, 40, 'kopf'))
    k = [(-.030, .050), (.030, .050), (.040, .040), (.040, -.020), (.029, -.020), (.029, .025), (.022, .025), (.022, -.095), (.004, -.095), (.004, -.025), (-.004, -.025), (-.004, -.095), (-.022, -.095), (-.022, .025), (-.029, .025), (-.029, -.020), (-.040, -.020), (-.040, .040)]; n = len(k)
    T.append(K._mesh('mann', [(cx+a, yy-.003, cz+b) for a, b in k]+[(cx+a, yy+.003, cz+b) for a, b in k], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)], L, False)); return T
def kabine(t, reihen=2, tuer_=True, nacht=True, wandweg=False, offen=False):
    """ganze Kabine. wandweg: rechte Wand fehlt (Blick von draussen hinein)"""
    A = {}; box((3.4, YV-YH, .05), (-1.7, (YV+YH)/2, -.025), teppich(), 0, 'boden'); box((.62, 1.3, .004), (-.45, 0, .0022), mat('trittmatte', '#4b5157', .6, .3, relief=.6, korn=60), .002, 'matte'); rm = rahmenmat()
    if not wandweg:
        if not offen: A['wand'] = rumpfwand(); rand(.086, -.004, .017, rm, 'zarge', .6)
        if tuer_: A['tuer'] = tuer()
        if not offen: flaeche(lambda u, v: (bow(ZO*v), YH+(-1.15-YH)*u, ZO*v), 2, 14, verkleidung(), 'seitenwand')
        for y in (() if offen else np.arange(-1.75, -6, -.52)): fensterring(bow(1.12)-.003, 1.12, .09, .13).location.y = y
    flaeche(lambda u, v: (XG-bow(ZO*v), YH+(YV-YH)*u, ZO*v), 2, 14, verkleidung(), 'gegenwand')
    for y in np.arange(-1.75, -6, -.52): q = fensterring(bow(1.12)-.003, 1.12, .09, .13); q.rotation_euler.z = math.pi; q.location = (XG, y, 0)
    for q in (loft([(-.02, .03), (.0, .04)], tuerlack(), 'gegentuer'), rand(.066, -.004, .017, rm, 'zarge2', .6)): q.rotation_euler.z = math.pi; q.location.x = XG
    P = [(bow(ZO), ZO), (-.30, 2.12), (-.75, 2.21), (-1.2, 2.25), (-1.7, 2.26), (-2.2, 2.25), (-2.65, 2.21), (-3.10, 2.12), (XG-bow(ZO), ZO)]; flaeche(lambda u, v: (float(np.interp(v*8, range(9), [p[0] for p in P])), YH+(YV-YH)*u, float(np.interp(v*8, range(9), [p[1] for p in P]))), 2, 33, verkleidung(), 'decke')
    for x in (-.52, -2.88): box((.05, YV-YH-.2, .012), (x, (YV+YH)/2, 2.155), leuchte('lichtband', '#ffd9a0', 2.2 if nacht else 1.2), .004, 'lichtband')
    for s, x in ((1, -.28), (-1, -3.12)):
        for y in (() if offen else np.arange(-1.9, -6., -.95)): box((.52, .93, .34), (x, y-.05, 1.86), verkleidung(), .07, 'gepaeckfach'); box((.012, .12, .03), (x-s*.262, y-.05, 1.76), chrom(), .004, 'fachgriff')
    box((3.4, .04, 2.3), (-1.7, YV+.03, 1.13), verkleidung(), 0, 'trennwand'); A['wc'] = wc(); A['vorhang'] = vorhang(-2.05, -1.18, YV-.10, t); zyl(.011, 1.0, (-1.62, YV-.10, 2.01), chrom(), 'x', .002, 24, 'stange')
    ku = mat('kueche', '#aeb4b6', .32, .75, relief=.05, korn=200); box((1.15, .42, .92), (-2.72, YV-.20, .46), ku, .012, 'kueche'); box((1.17, .45, .03), (-2.72, YV-.21, .935), mat('platte', '#e7e3da', .3, lack=.4), .008, 'ablage')
    for i in range(3):
        for j in range(2): box((.35, .02, .40), (-3.10+.38*i, YV-.415, .24+.44*j), ku, .014, 'fach'); box((.12, .02, .02), (-3.10+.38*i, YV-.43, .36+.44*j), petrol(), .005, 'riegel')
        box((.35, .30, .36), (-3.10+.38*i, YV-.14, 1.72), ku, .014, 'oberfach')
    for i in range(4): rohr(.033, .030, .085, (-2.95+.085*i, YV-.22, .995), M('papier'), n=32)
    if reihen: A['sitze'], A['tuecher'] = sitze(reihen)
    return A
def licht(von, ziel, gr, kraft, farbe=(1, .86, .68), name='licht', winkel=None):
    from common import area; a = area(V(*von), V(*ziel), gr, kraft, farbe, name); a.visible_camera = a.visible_glossy = False
    if winkel: a.data.spread = math.radians(winkel)
    return a
def welt(farbe, k): w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*farbe, 1); b.inputs[1].default_value = k
def nachtlicht(k=1., ziel=(-.55, 0, 1.2)):
    gebraucht(); welt((.16, .22, .36), .55*k); licht((-1.0, -.35, 2.18), ziel, .22, 26*k, (1, .82, .58), 'leselicht', 120); licht((-1.7, -1.4, 2.15), (-1.0, .3, .9), .8, 16*k, (1, .84, .64), 'decke'); licht((-2.6, .5, 1.9), ziel, .7, 9*k, (.62, .78, 1), 'kuehl'); licht((-1.5, -2.6, 2.15), (-1.45, -2.2, .8), .5, 9*k, (1, .82, .58), 'reihen')

def gebrauch(name, dreck=.30, kratzer=.35, boden=True):
    """Gebrauchsspuren auf einem vorhandenen Material: Wischflecken, feine Kratzer, Schuhschrammen und Staub unten"""
    m = K._M.get(name)
    if not m or m.get('alt'): return
    m['alt'] = 1; n, L, p = _nt(m); g = n.new('ShaderNodeNewGeometry')
    def rausch(sk, det, ma, a, b):
        mp = n.new('ShaderNodeMapping'); L(g.outputs['Position'], mp.inputs[0]); mp.inputs['Scale'].default_value = ma; t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sk; t.inputs['Detail'].default_value = det; L(mp.outputs[0], t.inputs['Vector']); q = n.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'; q.inputs[1].default_value = a; q.inputs[2].default_value = b; L(t.outputs[0], q.inputs[0]); return q.outputs[0]
    def rech(op, a, b):
        q = n.new('ShaderNodeMath'); q.operation = op
        for i, x in enumerate((a, b)):
            if isinstance(x, (int, float)): q.inputs[i].default_value = x
            else: L(x, q.inputs[i])
        return q.outputs[0]
    wisch = rausch(2.6, 5, (1, 1, .7), .46, .74); kr = rech('MULTIPLY', rausch(16, 2, (1, .10, 1.6), .66, .72), rausch(1.7, 2, (1, 1, 1), .48, .62)); d = rech('ADD', rech('MULTIPLY', wisch, dreck*.5), rech('MULTIPLY', kr, kratzer*.6))
    if boden: s = n.new('ShaderNodeSeparateXYZ'); L(g.outputs['Position'], s.inputs[0]); u = n.new('ShaderNodeMapRange'); u.inputs[1].default_value = .55; u.inputs[2].default_value = 0; L(s.outputs[2], u.inputs[0]); d = rech('ADD', d, rech('MULTIPLY', rech('MULTIPLY', u.outputs[0], rausch(7, 6, (1, .5, 1.6), .40, .66)), dreck*1.1))
    x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; c = p.inputs['Base Color']; x.inputs[7].default_value = (.42, .37, .31, 1); L(rech('MINIMUM', d, .8), x.inputs[0])
    if c.is_linked: L(c.links[0].from_socket, x.inputs[6])
    else: x.inputs[6].default_value = c.default_value
    L(x.outputs[2], c); q = p.inputs['Roughness']
    if not q.is_linked: L(rech('ADD', rech('MULTIPLY', wisch, .20), q.default_value), q)
def gebraucht(q=1.):
    for k, a, b in (('tuerlack', .62, .95), ('verkleidung', .55, .6), ('sockel', .45, .7), ('falttuer', .55, .8), ('petrol', .5, .8), ('rahmen', .4, .6), ('trittmatte', .5, .5)): gebrauch(k, a*q, b*q)
