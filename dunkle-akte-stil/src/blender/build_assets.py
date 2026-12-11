"""Baut Figur und Welt in Blender (headless) und exportiert sie als GLB fuer den Three.js-Renderer.

Aufruf (einmalig: pip install bpy):
    python3 blender/build_assets.py            -> assets/figur.glb + assets/welt.glb

Konventionen
- Blender: Z oben, Figur schaut nach -Y. Im GLB / Three.js: Y oben, Figur schaut nach +Z.
- Animationen liegen als NLA-Spuren im GLB (Name der Spur = Name des Clips).
- Lichter setzt der Renderer. Blender liefert nur Marker (Empties "Licht_*", "Marker_*").
"""
import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector, Quaternion

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
FPS = 30


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS


def material(name, color, emission=0.0, rough=0.86):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    c = tuple(((int(color[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1.0,)
    b.inputs['Base Color'].default_value = c
    b.inputs['Roughness'].default_value = rough
    if emission:
        b.inputs['Emission Color'].default_value = c
        b.inputs['Emission Strength'].default_value = emission
    return m


def export(name):
    path = os.path.join(OUT, name)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=False, export_yup=True,
        export_animations=True, export_animation_mode='NLA_TRACKS', export_extras=True,
        export_apply=False,
    )
    print('exportiert:', path, os.path.getsize(path), 'Bytes')


# =====================================================================================
# FIGUR: Strichfigur mit Skelett, einem gehaeuteten Mesh und Clips
# =====================================================================================
# name: (parent, head, tail)   -- .L = +X (linke Seite der Figur), .R = -X
BONES = {
    'root':       (None,        (0, 0, 0),         (0, 0, 0.12)),
    'hips':       ('root',      (0, 0, 0.94),      (0, 0, 1.06)),
    'spine':      ('hips',      (0, 0, 1.06),      (0, 0, 1.28)),
    'chest':      ('spine',     (0, 0, 1.28),      (0, 0, 1.50)),
    'neck':       ('chest',     (0, 0, 1.50),      (0, 0, 1.58)),
    'head':       ('neck',      (0, 0, 1.58),      (0, 0, 1.84)),
}
for s, sx in (('L', 1), ('R', -1)):
    BONES.update({
        f'upperarm.{s}': ('chest',          (0.17 * sx, 0, 1.46), (0.19 * sx, 0, 1.18)),
        f'forearm.{s}':  (f'upperarm.{s}',  (0.19 * sx, 0, 1.18), (0.20 * sx, 0, 0.92)),
        f'hand.{s}':     (f'forearm.{s}',   (0.20 * sx, 0, 0.92), (0.20 * sx, 0, 0.82)),
        f'thigh.{s}':    ('hips',           (0.09 * sx, 0, 0.94), (0.09 * sx, 0, 0.51)),
        f'shin.{s}':     (f'thigh.{s}',     (0.09 * sx, 0, 0.51), (0.09 * sx, 0, 0.08)),
        f'foot.{s}':     (f'shin.{s}',      (0.09 * sx, 0, 0.08), (0.09 * sx, -0.17, 0.03)),
    })
BONE_NAMES = list(BONES)


def build_figur():
    reset()
    col = bpy.context.scene.collection

    # ---- Skelett ----
    arm_data = bpy.data.armatures.new('FigurSkelett')
    arm = bpy.data.objects.new('Figur', arm_data)
    col.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for name, (parent, head, tail) in BONES.items():
        eb = arm_data.edit_bones.new(name)
        eb.head, eb.tail = head, tail
        if parent:
            eb.parent = arm_data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')

    # ---- Mesh ----
    mats = [material('Figur_Koerper', '#ECECF2'), material('Figur_Auge', '#101018')]
    mesh = bpy.data.meshes.new('FigurMesh')
    body = bpy.data.objects.new('FigurKoerper', mesh)
    col.objects.link(body)
    for m in mats:
        mesh.materials.append(m)
    for n in BONE_NAMES:
        body.vertex_groups.new(name=n)

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()

    def tag(geom, bone, mat=0):
        gi = BONE_NAMES.index(bone)
        for v in geom['verts']:
            v[dl][gi] = 1.0
            for f in v.link_faces:
                f.material_index = mat

    def limb(a, b, r, bone, r2=None, seg=8):
        a, b = Vector(a), Vector(b)
        d = b - a
        mat = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r2 or r, depth=d.length, matrix=mat)
        tag(g, bone)

    def ball(p, r, bone, mat=0, u=8, v=6, scale=(1, 1, 1)):
        m = Matrix.Translation(p) @ Matrix.Diagonal((*scale, 1))
        g = bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r, matrix=m)
        tag(g, bone, mat)

    R = 0.042  # Strichstaerke
    # Rumpf
    limb((0, 0, 0.94), (0, 0, 1.06), 0.075, 'hips', 0.07)
    limb((0, 0, 1.06), (0, 0, 1.28), 0.07, 'spine', 0.075)
    limb((0, 0, 1.28), (0, 0, 1.50), 0.075, 'chest', 0.06)
    ball((0, 0, 0.94), 0.078, 'hips')
    ball((0, 0, 1.50), 0.062, 'chest')
    limb((-0.17, 0, 1.46), (0.17, 0, 1.46), 0.05, 'chest')            # Schultern
    limb((-0.09, 0, 0.94), (0.09, 0, 0.94), 0.055, 'hips')            # Becken
    limb((0, 0, 1.48), (0, 0, 1.60), 0.034, 'neck')
    # Kopf + Augen (schaut nach -Y)
    ball((0, 0, 1.72), 0.15, 'head', u=14, v=10)
    for sx in (1, -1):
        ball((0.052 * sx, -0.136, 1.745), 0.02, 'head', mat=1, u=6, v=4, scale=(1, 0.5, 1.5))
    # Arme und Beine
    for s, sx in (('L', 1), ('R', -1)):
        for part in ('upperarm', 'forearm', 'thigh', 'shin'):
            _, head, tail = BONES[f'{part}.{s}']
            limb(head, tail, R, f'{part}.{s}')
            ball(head, R * 1.12, f'{part}.{s}')                         # Gelenkkugel
        ball(BONES[f'hand.{s}'][1], R * 1.12, f'hand.{s}')
        ball((0.20 * sx, 0, 0.87), 0.058, f'hand.{s}', scale=(0.75, 1, 1.15))   # Hand
        ball(BONES[f'foot.{s}'][1], R * 1.12, f'foot.{s}')
        ball((0.09 * sx, -0.085, 0.05), 0.05, f'foot.{s}', scale=(1.0, 2.3, 0.95))  # Fuss

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    body.parent = arm
    mod = body.modifiers.new('Armature', 'ARMATURE')
    mod.object = arm

    # ---- Animation ----
    pb = arm.pose.bones
    for b in pb:
        b.rotation_mode = 'QUATERNION'
    rest = {n: arm_data.bones[n].matrix_local.to_3x3() for n in BONE_NAMES}
    AX = {'X': Vector((1, 0, 0)), 'Y': Vector((0, 1, 0)), 'Z': Vector((0, 0, 1))}

    def rot(bone, **deg):
        """Drehung in Figur-Achsen (X = quer, Y = hinten, Z = oben), relativ zum Elternknochen.
        Bein/Arm nach vorn schwingen = negatives X. Knie beugen = positives X. Ellbogen beugen = negatives X."""
        q = Quaternion()
        for ax in 'ZXY':
            if ax in deg:
                q = q @ Quaternion(AX[ax], math.radians(deg[ax]))
        m = rest[bone].inverted() @ q.to_matrix() @ rest[bone]
        pb[bone].rotation_quaternion = m.to_quaternion()

    def clip(name, frames, pose_fn):
        """pose_fn(u) mit u = 0..1 setzt die Pose; jeder Frame wird als Key gespeichert."""
        ad = arm.animation_data or arm.animation_data_create()
        act = bpy.data.actions.new(name)
        ad.action = act
        for f in range(frames + 1):
            for b in pb:
                b.rotation_quaternion = Quaternion()
                b.location = (0, 0, 0)
            pose_fn(f / frames)
            for b in pb:
                b.keyframe_insert('rotation_quaternion', frame=f)
            pb['hips'].keyframe_insert('location', frame=f)
        track = ad.nla_tracks.new()
        track.name = name
        track.strips.new(name, 0, act)
        ad.action = None
        track.mute = True

    S = math.sin
    TAU = math.tau

    def idle(u):
        k = S(u * TAU)
        rot('chest', X=1.2 * k)
        rot('head', X=-1.0 * k)
        for s, sx in (('L', 1), ('R', -1)):
            rot(f'upperarm.{s}', Y=(4 + 1.2 * k) * -sx, X=-2)
            rot(f'forearm.{s}', X=-8)

    def walk(u):
        # 1 Zyklus = 2 Schritte. Auf der Stelle; der Renderer schiebt die Figur (WALK_SPEED).
        for s, ph in (('L', 0.0), ('R', 0.5)):
            p = (u + ph) * TAU
            rot(f'thigh.{s}', X=-24 * S(p) - 4)
            rot(f'shin.{s}', X=max(0.0, 46 * S(p - 1.9)) + 5)
            rot(f'foot.{s}', X=-8 * S(p - 0.6))
            q = (u + ph + 0.5) * TAU     # Arme gegengleich
            sx = 1 if s == 'L' else -1
            rot(f'upperarm.{s}', X=-22 * S(q), Y=4 * -sx)
            rot(f'forearm.{s}', X=-14 - 10 * max(0.0, S(q)))
        rot('hips', Z=5 * S(u * TAU))
        rot('chest', Z=-8 * S(u * TAU), X=-3)
        rot('head', Z=3 * S(u * TAU), X=2)
        pb['hips'].location = (0, 0.022 * math.cos(u * 2 * TAU) - 0.02, 0)   # Auf und Ab (Knochen-Y = oben)

    def smooth(x, a, b):
        t = min(1.0, max(0.0, (x - a) / (b - a)))
        return t * t * (3 - 2 * t)

    def tuer_oeffnen(u):
        # 0-0.3 Arm hoch zum Griff, 0.3-0.45 Griff druecken, 0.45-0.8 aufschieben, 0.8-1 Arm zurueck
        up = smooth(u, 0.0, 0.3) - smooth(u, 0.8, 1.0)
        press = smooth(u, 0.3, 0.42) - smooth(u, 0.5, 0.62)
        push = smooth(u, 0.45, 0.72) - smooth(u, 0.8, 1.0)
        rot('upperarm.R', X=-(50 - 9 * press + 22 * push) * up, Y=6 * up, Z=-10 * up)
        rot('forearm.R', X=-(16 + 14 * press - 10 * push) * up - 8 * (1 - up))
        rot('hand.R', X=-12 * press)
        rot('spine', X=-(2 * up + 7 * push))
        rot('chest', X=-(2 * up + 5 * push), Z=10 * up)
        rot('head', X=6 * up - 4 * push)
        rot('upperarm.L', Y=-4, X=6 * push)
        rot('forearm.L', X=-8)
        rot('thigh.L', X=-10 * push)
        rot('shin.L', X=8 * push)
        rot('thigh.R', X=9 * push)

    clip('Idle', 60, idle)
    clip('Walk', 30, walk)
    clip('TuerOeffnen', 54, tuer_oeffnen)
    for b in pb:
        b.rotation_quaternion = Quaternion()
        b.location = (0, 0, 0)
    export('figur.glb')


# =====================================================================================
# WELT: Flur, Wand mit Tuer (eigenes Objekt, Ursprung am Scharnier), Zimmer dahinter
# =====================================================================================
def build_welt():
    reset()
    col = bpy.context.scene.collection
    MAT = {
        'wand':    material('Wand', '#29304A'),
        'wand2':   material('Wand_Zimmer', '#3A2530'),
        'boden':   material('Boden', '#4A3B33'),
        'boden2':  material('Boden_Zimmer', '#2A2226'),
        'decke':   material('Decke', '#1B2033'),
        'leiste':  material('Leiste', '#D8D4CC'),
        'tuer':    material('Tuer', '#7A5A3C'),
        'rahmen':  material('Rahmen', '#C9C2B4'),
        'metall':  material('Metall', '#B9B4A8', rough=0.45),
        'holz':    material('Holz', '#5A4030'),
        'teppich': material('Teppich', '#7A2E2E'),
        'bild':    material('Bild', '#8FA3B8'),
        'lampe':   material('Lampe_Glas', '#FFD9A0', emission=6.0),
        'lampe2':  material('Lampe_Rot', '#FF4030', emission=6.0),
        'schwarz': material('Schwarz', '#0C0C12'),
    }

    def box(name, mat, lo, hi, parent=None):
        """Quader von Ecke lo bis Ecke hi (Weltkoordinaten bzw. lokal zum Elternobjekt)."""
        lo, hi = Vector(lo), Vector(hi)
        me = bpy.data.meshes.new(name)
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((lo + hi) / 2) @ Matrix.Diagonal((*(hi - lo), 1)))
        bm.to_mesh(me)
        bm.free()
        me.materials.append(MAT[mat])
        ob = bpy.data.objects.new(name, me)
        col.objects.link(ob)
        if parent:
            ob.parent = parent
        return ob

    def empty(name, loc):
        ob = bpy.data.objects.new(name, None)
        ob.location = loc
        ob.empty_display_size = 0.2
        col.objects.link(ob)
        return ob

    # Masse: Flur x -1.2..1.2, y 5..-2 ; Tuerwand bei y=-2 ; Zimmer y -2..-6.5, x -2.4..2.4 ; Hoehe 2.6
    H, TW, TH, WY, D = 2.6, 0.92, 2.06, -2.0, 0.12   # Hoehe, Tuerbreite, Tuerhoehe, Wand-y, Wandstaerke
    box('Boden_Flur', 'boden', (-1.2, WY, -0.1), (1.2, 5, 0))
    box('Decke_Flur', 'decke', (-1.2, WY, H), (1.2, 5, H + 0.1))
    box('Wand_Links', 'wand', (1.2, WY, 0), (1.3, 5, H))            # von der Figur aus links (+X)
    box('Wand_Rechts', 'wand', (-1.3, WY, 0), (-1.2, 5, H))         # wird im Demo ausgeblendet (Puppenhaus-Schnitt)
    box('Wand_Hinten', 'wand', (-1.3, 5, 0), (1.3, 5.1, H))
    box('Leiste_Links', 'leiste', (1.17, WY, 0), (1.2, 5, 0.09))
    # Tuerwand: links, rechts, Sturz
    box('Tuerwand_A', 'wand', (TW / 2, WY - D, 0), (2.5, WY, H))
    box('Tuerwand_B', 'wand', (-2.5, WY - D, 0), (-TW / 2, WY, H))
    box('Tuerwand_Sturz', 'wand', (-TW / 2, WY - D, TH), (TW / 2, WY, H))
    # Rahmen
    box('Rahmen_A', 'rahmen', (TW / 2 - 0.02, WY - D - 0.02, 0), (TW / 2 + 0.07, WY + 0.02, TH + 0.07))
    box('Rahmen_B', 'rahmen', (-TW / 2 - 0.07, WY - D - 0.02, 0), (-TW / 2 + 0.02, WY + 0.02, TH + 0.07))
    box('Rahmen_Oben', 'rahmen', (-TW / 2 - 0.07, WY - D - 0.02, TH - 0.02), (TW / 2 + 0.07, WY + 0.02, TH + 0.07))

    # Tuer: Ursprung am Scharnier (x = +TW/2), Blatt zeigt lokal nach -X, schwingt ins Zimmer (-Y)
    tuer = empty('Tuer', (TW / 2 - 0.02, WY - D / 2, 0))
    w = TW - 0.05
    box('Tuerblatt', 'tuer', (-w, -0.022, 0.01), (0, 0.022, TH - 0.03), parent=tuer)
    for i, (z0, z1) in enumerate(((0.18, 0.92), (1.06, 1.86))):          # Kassetten als flache Aufsaetze
        for j, y in enumerate((0.022, -0.03)):
            box(f'Kassette_{i}{j}', 'holz', (-w + 0.12, y, z0), (-0.12, y + 0.008, z1), parent=tuer)
    griff = empty('Tuergriff', (-w + 0.09, 0, 1.05))
    griff.parent = tuer
    for j, sy in enumerate((1, -1)):
        box(f'Griff_Rosette{j}', 'metall', (-0.025, 0.022 * sy, -0.07), (0.025, 0.03 * sy, 0.07), parent=griff)
        box(f'Griff_Stift{j}', 'metall', (-0.012, 0.03 * sy, -0.012), (0.012, 0.075 * sy, 0.012), parent=griff)
        box(f'Griff_Hebel{j}', 'metall', (-0.012, 0.06 * sy, -0.012), (0.13, 0.08 * sy, 0.012), parent=griff)
    empty('Marker_Griff', (0.05, 0.07, 0)).parent = griff               # Griffpunkt fuer die Hand (Flurseite)

    # Clip "TuerAuf": Griff runter, Tuer schwingt auf
    def obj_clip(ob, name, keys, axis):
        ob.rotation_mode = 'XYZ'
        ad = ob.animation_data_create()
        act = bpy.data.actions.new(name + '_' + ob.name)
        ad.action = act
        for f, deg in keys:
            ob.rotation_euler[axis] = math.radians(deg)
            ob.keyframe_insert('rotation_euler', frame=f)
        tr = ad.nla_tracks.new()
        tr.name = name
        tr.strips.new(name, 0, act)
        ad.action = None
        ob.rotation_euler = (0, 0, 0)

    obj_clip(tuer, 'TuerAuf', [(0, 0), (16, 0), (24, 6), (48, 78), (62, 97), (70, 100), (75, 100)], 2)
    obj_clip(griff, 'TuerAuf', [(0, 0), (12, 0), (18, -28), (26, -28), (34, 0), (75, 0)], 1)

    # Zimmer hinter der Tuer
    box('Boden_Zimmer', 'boden2', (-2.5, -6.5, -0.1), (2.5, WY - D, 0))
    box('Decke_Zimmer', 'decke', (-2.5, -6.5, H), (2.5, WY - D, H + 0.1))
    box('Zimmer_Wand_Hinten', 'wand2', (-2.5, -6.6, 0), (2.5, -6.5, H))
    box('Zimmer_Wand_Links', 'wand2', (2.5, -6.5, 0), (2.6, WY - D, H))
    box('Zimmer_Wand_Rechts', 'wand2', (-2.6, -6.5, 0), (-2.5, WY - D, H))
    # Stuhl mitten im Zimmer
    st = empty('Stuhl', (0.25, -4.6, 0))
    box('Stuhl_Sitz', 'holz', (-0.22, -0.22, 0.44), (0.22, 0.22, 0.49), parent=st)
    box('Stuhl_Lehne', 'holz', (-0.22, -0.22, 0.49), (0.22, -0.17, 1.0), parent=st)
    for i, (x, y) in enumerate(((-0.2, -0.2), (0.2, -0.2), (-0.2, 0.2), (0.2, 0.2))):
        box(f'Stuhl_Bein{i}', 'holz', (x - 0.02, y - 0.02, 0), (x + 0.02, y + 0.02, 0.44), parent=st)

    # Flur-Einrichtung
    box('Teppich', 'teppich', (-0.55, -1.2, 0), (0.55, 3.4, 0.012))
    box('Kommode', 'holz', (0.78, 1.2, 0), (1.17, 2.3, 0.82))
    box('Kommode_Platte', 'leiste', (0.75, 1.17, 0.82), (1.17, 2.33, 0.85))
    for i in range(3):
        box(f'Kommode_Griff{i}', 'metall', (0.765, 1.67, 0.17 + i * 0.25), (0.78, 1.83, 0.19 + i * 0.25))
    box('Bild_Rahmen', 'schwarz', (1.165, -0.5, 1.25), (1.2, 0.3, 1.95))
    box('Bild', 'bild', (1.155, -0.44, 1.31), (1.17, 0.24, 1.89))
    box('Bild2_Rahmen', 'schwarz', (1.165, 3.0, 1.35), (1.2, 3.6, 1.85))
    box('Bild2', 'bild', (1.155, 3.05, 1.40), (1.17, 3.55, 1.80))
    # Haengelampen
    for name, mat, (x, y) in (('Lampe_Flur', 'lampe', (0, 1.0)), ('Lampe_Zimmer', 'lampe2', (0.25, -4.6))):
        box(name + '_Kabel', 'schwarz', (x - 0.008, y - 0.008, 2.15), (x + 0.008, y + 0.008, H))
        box(name + '_Schirm', 'schwarz', (x - 0.14, y - 0.14, 2.07), (x + 0.14, y + 0.14, 2.15))
        box(name + '_Birne', mat, (x - 0.05, y - 0.05, 1.99), (x + 0.05, y + 0.05, 2.07))
        empty('Licht_' + name.split('_')[1], (x, y, 1.97))
    empty('Marker_Start', (-0.15, 2.6, 0))
    empty('Marker_VorTuer', (-0.15, WY + 0.50, 0))
    empty('Marker_Ziel', (-0.05, -3.6, 0))
    export('welt.glb')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    build_figur()
    build_welt()
