"""Gemeinsame Blender-Hilfen für Shiratori (shiratori01). Läuft nur in Blender: blender -b --factory-startup -P ort_xxx.py
Einheiten: Meter. Blender Z-oben, Figuren schauen nach -Y. glb-Export wandelt nach Y-oben (Three.js).
"""
import bpy, bmesh, math, json, os, sys, random
from mathutils import Vector, Quaternion, Matrix

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORTE = os.path.join(ROOT, 'orte'); FIG = os.path.join(ROOT, 'figuren'); PROBEN = os.path.join(ROOT, 'proben')
for d in (ORTE, FIG, PROBEN): os.makedirs(d, exist_ok=True)

_mats = {}; META = {'anim': [], 'lichter': [], 'npc': [], 'notiz': ''}
_lights = []


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear(); META.update({'anim': [], 'lichter': [], 'npc': [], 'notiz': ''}); _lights.clear()


def lin(h):
    h = h.lstrip('#'); h = ''.join(ch * 2 for ch in h) if len(h) == 3 else h; c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c] + [1.0]


import colorsys
KLASSEN = ('holz_', 'putz_', 'stoff_', 'metall_', 'glas_', 'stein_', 'schnee_', 'lampe')
def kraeftig(hexcol, v=1.22, sat=1.18):
    """Welt-Look K1 (Ali 15.12.): heller + kräftigere Farben, Zeichnung bleibt (Helligkeit begrenzt)."""
    h = hexcol.lstrip('#'); h = ''.join(ch * 2 for ch in h) if len(h) == 3 else h
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    hh, ss, vv = colorsys.rgb_to_hsv(r, g, b)
    ss = min(1.0, ss * sat); vv = min(.96, vv * v + .03)
    r, g, b = colorsys.hsv_to_rgb(hh, ss, vv)
    return '#%02x%02x%02x' % (int(r * 255), int(g * 255), int(b * 255))
def klasse(hexcol, rough, metal, alpha):
    """Materialname nach Klasse (Visual-Quality-Engine: holz_/putz_/metall_/glas_/stein_/schnee_)."""
    if alpha < 1: return 'glas_'
    if metal >= .3: return 'metall_'
    h = hexcol.lstrip('#'); h = ''.join(ch * 2 for ch in h) if len(h) == 3 else h
    r, g, b = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    hh, ss, vv = colorsys.rgb_to_hsv(r, g, b)
    if vv > .85 and ss < .15 or (b > r and vv > .8): return 'schnee_'
    if .03 < hh < .12 and ss > .3: return 'holz_'
    if ss < .12: return 'stein_'
    return 'putz_'


def M(hexcol, rough=.85, emit=0.0, alpha=1.0, metal=0.0, name=None):
    key = (hexcol, rough, emit, alpha, metal)
    if key in _mats: return _mats[key]
    if not emit and not name: name = klasse(hexcol, rough, metal, alpha) + hexcol.lstrip('#')
    if not emit: hexcol_k = kraeftig(hexcol)
    else: hexcol_k = hexcol
    m = bpy.data.materials.new(name or ('m_' + hexcol.lstrip('#') + ('_e' if emit else '')))
    m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(hexcol_k); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = lin(hexcol); b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        try: m.surface_render_method = 'BLENDED'
        except Exception: pass
    _mats[key] = m; return m


def _obj(name, bm, mat, loc, rot, parent=None, bone=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(r) for r in rot]
    if mat: me.materials.append(mat)
    for p in me.polygons: p.use_smooth = False
    if parent: o.parent = parent
    if bone: o['bone'] = bone
    return o


def box(name, loc, size, mat, rot=(0, 0, 0), bevel=0.0, parent=None, bone=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= size[0]; v.co.y *= size[1]; v.co.z *= size[2]
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(bevel, min(size) * .45), segments=2, affect='EDGES')
    return _obj(name, bm, mat, loc, rot, parent, bone)


def cyl(name, loc, r, h, mat, r2=None, verts=12, rot=(0, 0, 0), parent=None, bone=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=verts, radius1=r, radius2=r if r2 is None else r2, depth=h)
    return _obj(name, bm, mat, loc, rot, parent, bone)


def sph(name, loc, r, mat, scale=(1, 1, 1), seg=10, parent=None, bone=None, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(4, seg // 2 + 1), radius=r)
    for v in bm.verts: v.co.x *= scale[0]; v.co.y *= scale[1]; v.co.z *= scale[2]
    return _obj(name, bm, mat, loc, rot, parent, bone)


def poly(name, verts, faces, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    bm = bmesh.new(); vs = [bm.verts.new(v) for v in verts]
    for f in faces: bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return _obj(name, bm, mat, loc, rot, parent)


def giebel(name, loc, w, d, h, mat, rot=(0, 0, 0), ueber=0.0):
    """Satteldach: Breite w (x), Tiefe d (y), Höhe h; First entlang y."""
    a, b = w / 2 + ueber, d / 2 + ueber
    v = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (0, -b, h), (0, b, h)]
    f = [(0, 1, 4), (2, 3, 5), (1, 2, 5, 4), (3, 0, 4, 5), (0, 3, 2, 1)]
    return poly(name, v, f, mat, loc, rot)


def tanne(name, loc, h, snow=True):
    gr, sn = M('#1f4a3a', .9), M('#e9eef5', .9)
    cyl(name + '_stamm', (loc[0], loc[1], loc[2] + h * .08), h * .03, h * .16, M('#4a3426'), verts=6)
    for i in range(4):
        z = loc[2] + h * (.16 + i * .2); r = h * (.26 - i * .05)
        cyl(f'{name}_k{i}', (loc[0], loc[1], z + h * .1), r, h * .24, gr, r2=0.01, verts=7)
        if snow: cyl(f'{name}_s{i}', (loc[0], loc[1], z + h * .125), r * .78, h * .12, sn, r2=0.01, verts=7)


def text(name, s, loc, size, mat, rot=(90, 0, 0), extrude=0.01, align='CENTER'):
    c = bpy.data.curves.new(name, 'FONT'); c.body = s; c.size = size; c.extrude = extrude
    c.align_x = align; c.align_y = 'CENTER'
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = [math.radians(r) for r in rot]; c.materials.append(mat)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); return bpy.context.view_layer.objects.active


def lampe(name, loc, farbe='#ffb866', energie=40, radius=0.07, flackern=True):
    """Sichtbare Lampe (leuchtende Kugel) + Lichtangabe für Three.js (PointLight) + Probelicht in Blender."""
    sph(name, loc, radius, M(farbe, emit=2.2, name='lampe'), seg=8)
    META['lichter'].append({'name': name, 'pos': t3(loc), 'farbe': farbe, 'staerke_w': round(energie * 1.5, 1), 'flackern': flackern})
    _lights.append(('POINT', loc, farbe, energie))


def anim(obj, typ, **kw):
    """Animierter Teil: Three.js dreht/verschiebt den Knoten. typ: rotate|bob|slide|flicker|loop_slide."""
    obj.name = 'anim_' + obj.name.replace('anim_', ''); META['anim'].append(dict(node=obj.name, typ=typ, **kw)); return obj


def npc(figur, pos, clip='idle', weg=None, tempo=1.0, dreh=0, notiz=''):
    """Platzhalter für eine Hintergrundfigur (Figuren-glb wird von Three.js eingesetzt)."""
    META['npc'].append(dict(figur=figur, pos=t3(pos), clip=clip, weg=[t3(p) for p in (weg or [])], tempo=tempo, dreh_grad=dreh, notiz=notiz))


def t3(v):  # Blender (x,y,z Z-oben) -> Three.js (x, z, -y)
    return [round(v[0], 3), round(v[2], 3), round(-v[1], 3)]


def sun_probe(farbe, energie, richtung=(35, 0, 40)):
    _lights.append(('SUN', richtung, farbe, energie))


def himmel(farbe, nebel=None):
    META['himmel'] = farbe; META['nebel'] = nebel


def export(name, ordner=None, cam=None, tiere=False, anim_export=False, notiz=''):
    ordner = ordner or ORTE
    for o in list(bpy.data.objects):
        if o.type == 'EMPTY': pass
    META['notiz'] = notiz
    if cam: META['kamera_probe'] = dict(pos=t3(cam[0]), ziel=t3(cam[1]), brennweite=cam[2] if len(cam) > 2 else 28)
    fp = os.path.join(ordner, name + '.glb')
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=fp, export_format='GLB', export_apply=True, export_cameras=False, export_lights=False,
                              export_yup=True, export_animations=anim_export, export_image_format='NONE',
                              export_animation_mode='NLA_TRACKS' if anim_export else 'ACTIONS')
    with open(os.path.join(ordner, name + '.json'), 'w', encoding='utf-8') as f: json.dump(META, f, ensure_ascii=False, indent=1)
    print('EXPORT', fp, round(os.path.getsize(fp) / 1024), 'KB')
    return fp


def probe(name, cam, himmel_farbe='#6f7fa6', hoehe=960, breite=540, proben=PROBEN, sonne=None):
    """Probebild (EEVEE, klein) – nur zum Ansehen, nicht für das Video."""
    sc = bpy.context.scene
    try: sc.render.engine = 'BLENDER_EEVEE'
    except Exception: sc.render.engine = 'BLENDER_EEVEE_NEXT'
    sc.render.resolution_x, sc.render.resolution_y = breite, hoehe
    try: sc.eevee.taa_render_samples = 24
    except Exception: pass
    sc.view_settings.view_transform = 'AgX'
    w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = lin(himmel_farbe); bg.inputs[1].default_value = 0.9
    for i, (t, p, c, e) in enumerate(_lights):
        ld = bpy.data.lights.new(f'L{i}', t); ld.color = lin(c)[:3]
        ld.energy = e * 110 if t == 'POINT' else e
        lo = bpy.data.objects.new(f'L{i}', ld); bpy.context.collection.objects.link(lo)
        if t == 'POINT': lo.location = p; ld.shadow_soft_size = .15
        else: lo.rotation_euler = [math.radians(a) for a in p]
    fl = bpy.data.lights.new('fill', 'POINT'); fl.energy = 330; fl.color = (1, .95, .88); fo = bpy.data.objects.new('fill', fl)
    bpy.context.collection.objects.link(fo); fo.location = (Vector(cam[0]) + Vector((0, 0, .4)))
    cd = bpy.data.cameras.new('c'); cd.lens = cam[2] if len(cam) > 2 else 28
    co = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(co); co.location = cam[0]
    d = Vector(cam[1]) - Vector(cam[0]); co.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
    os.makedirs(proben, exist_ok=True); sc.render.filepath = os.path.join(proben, name + '.png')
    bpy.ops.render.render(write_still=True); print('PROBE', sc.render.filepath)


def zeit_start(): 
    import time, datetime
    return time.time(), datetime.datetime.now().isoformat(timespec='seconds')


def zeit_ende(name, art, st):
    import time, datetime
    p = os.path.join(ROOT, 'zeit.json')
    try: z = json.load(open(p, encoding='utf-8'))
    except Exception: z = []
    z = [e for e in z if e['name'] != name]
    z.append(dict(name=name, art=art, start=st[1], ende=datetime.datetime.now().isoformat(timespec='seconds'), sek=round(time.time() - st[0], 1)))
    json.dump(z, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)


def bauen(name, cam, himmel_farbe, fn, notiz='', cam2=None):
    """Standard-Ablauf eines Ortes: Szene bauen (fn), exportieren, Probebild(er) rendern. Misst die Arbeitszeit."""
    st = zeit_start(); reset(); fn()
    try:
        from dekor import dekor_fuer; dekor_fuer(name)
    except ImportError: pass
    export(name, cam=cam, notiz=notiz)
    probe(name, cam, himmel_farbe)
    if cam2: probe(name + '_b', cam2, himmel_farbe)
    zeit_ende(name, 'Ort', st)


# ---------- Hände mit echten Fingern (3 Glieder, Daumen 2) ----------
def hand(name, loc, seite, mat, curl=20, parent=None, bone=None, skala=1.0, rot=(0, 0, 0), zeigen=False):
    """Hand: Handfläche + 4 Finger je 3 Glieder + Daumen 2 Glieder. Lokal hängt die Hand nach -Z, Finger krümmen nach -Y.
    seite=+1 links (Daumen bei x+), -1 rechts. zeigen=True: nur Zeige- und Mittelfinger gestreckt, Rest geballt (Zigarette)."""
    s = skala
    root = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(root)
    root.location = loc; root.rotation_euler = [math.radians(r) for r in rot]
    if parent: root.parent = parent
    box(name + '_hf', (0, 0, -.045 * s), (.085 * s, .028 * s, .09 * s), mat, bevel=.008 * s, parent=root, bone=bone)
    laengen = [(.040, .026, .020), (.046, .030, .022), (.042, .028, .020), (.034, .022, .018)]
    for i in range(4):
        x = (-.0315 + i * .021) * s * seite
        c = curl
        if zeigen: c = 4 if i < 2 else 80
        pos = Vector((x, 0, -.09 * s)); ang = 0.0
        for g, L in enumerate(laengen[i]):
            L *= s; ang += math.radians(c * (1 + g * .35))
            d = Vector((0, -math.sin(ang), -math.cos(ang))); ctr = pos + d * (L / 2)
            cyl(f'{name}_f{i}{g}', tuple(ctr), .0085 * s, L, mat, verts=6, rot=(-math.degrees(ang), 0, 0), parent=root, bone=bone)
            pos += d * L
    pos = Vector((-seite * .045 * s, -.006 * s, -.035 * s)); ang = math.radians(22)
    for g, L in enumerate((.034 * s, .028 * s)):
        d = Vector((-seite * math.sin(ang), -.15, -math.cos(ang))).normalized(); ctr = pos + d * (L / 2)
        cyl(f'{name}_d{g}', tuple(ctr), .0095 * s, L, mat, verts=6, rot=(0, seite * math.degrees(ang), 0), parent=root, bone=bone)
        pos += d * L; ang += math.radians(14)
    return root


# ---------- Figuren-Hilfen (Skelett) ----------
def world_to_local_q(pb, axis_angles):
    """Drehung in Weltachsen (rx,ry,rz in Grad) -> Quaternion im Rest-System des Knochens."""
    rx, ry, rz = [math.radians(a) for a in axis_angles]
    qw = Quaternion((0, 0, 1), rz) @ Quaternion((0, 1, 0), ry) @ Quaternion((1, 0, 0), rx)
    Rr = pb.bone.matrix_local.to_3x3().to_quaternion()
    return Rr.inverted() @ qw @ Rr
