"""Baut Figur und Welt in Blender (headless) und exportiert GLBs fuer den Three.js-Renderer.

    pip install bpy && python3 blender/build_assets.py     -> assets/figur.glb, assets/welt.glb

- Figur: Skelett + ein gehaeutetes Mesh + Clips (NLA-Spuren). Blender: Z oben, Figur schaut nach -Y.
  Im GLB / Three.js: Y oben, Figur schaut nach +Z.
- Welt: alle Masse stehen hier in THREE-Koordinaten (x rechts, y oben, z zur Kamera); T() rechnet um.
  Jedes Set haengt an einem Empty "Set_*", Requisiten an "Prop_*". Der Renderer blendet ein/aus.
"""
import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector, Quaternion

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
FPS = 30
S, C, TAU = math.sin, math.cos, math.tau


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = FPS


def material(name, color, emission=0.0, rough=0.9):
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
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_animations=True,
                              export_animation_mode='NLA_TRACKS', export_extras=True)
    print('exportiert:', name, os.path.getsize(path), 'Bytes')


def smooth(x, a, b):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# =====================================================================================
# FIGUR
# =====================================================================================
BONES = {
    'root':  (None,    (0, 0, 0),    (0, 0, 0.12)),
    'hips':  ('root',  (0, 0, 0.94), (0, 0, 1.06)),
    'spine': ('hips',  (0, 0, 1.06), (0, 0, 1.28)),
    'chest': ('spine', (0, 0, 1.28), (0, 0, 1.50)),
    'neck':  ('chest', (0, 0, 1.50), (0, 0, 1.58)),
    'head':  ('neck',  (0, 0, 1.58), (0, 0, 1.84)),
    'eyes':  ('head',  (0, -0.136, 1.745), (0, -0.136, 1.80)),   # Skalierung in Y (Three) = Augen zu
}
for s, sx in (('L', 1), ('R', -1)):
    BONES.update({
        f'upperarm.{s}': ('chest',         (0.17 * sx, 0, 1.46), (0.19 * sx, 0, 1.18)),
        f'forearm.{s}':  (f'upperarm.{s}', (0.19 * sx, 0, 1.18), (0.20 * sx, 0, 0.92)),
        f'hand.{s}':     (f'forearm.{s}',  (0.20 * sx, 0, 0.92), (0.20 * sx, 0, 0.82)),
        f'thigh.{s}':    ('hips',          (0.09 * sx, 0, 0.94), (0.09 * sx, 0, 0.51)),
        f'shin.{s}':     (f'thigh.{s}',    (0.09 * sx, 0, 0.51), (0.09 * sx, 0, 0.08)),
        f'foot.{s}':     (f'shin.{s}',     (0.09 * sx, 0, 0.08), (0.09 * sx, -0.17, 0.03)),
    })
BONE_NAMES = list(BONES)
SIDES = (('L', 1), ('R', -1))


def build_figur():
    reset()
    col = bpy.context.scene.collection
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

    mats = [material('Figur_Koerper', '#F2F2F6', rough=0.8), material('Figur_Auge', '#101018')]
    mesh = bpy.data.meshes.new('FigurMesh')
    body = bpy.data.objects.new('FigurKoerper', mesh)
    col.objects.link(body)
    for m in mats:
        mesh.materials.append(m)
    for n in BONE_NAMES:
        body.vertex_groups.new(name=n)
    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()

    def tag(geom, bone, mat=0, caps_smooth=False):
        gi = BONE_NAMES.index(bone)
        for v in geom['verts']:
            v[dl][gi] = 1.0
            for f in v.link_faces:
                f.material_index = mat
                f.smooth = caps_smooth or len(f.verts) == 4

    def limb(a, b, r, bone, r2=None, seg=12):
        a, b = Vector(a), Vector(b)
        d = b - a
        mat = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        tag(bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r2 or r, depth=d.length, matrix=mat), bone)

    def ball(p, r, bone, mat=0, u=12, v=8, scale=(1, 1, 1)):
        tag(bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r,
                                      matrix=Matrix.Translation(p) @ Matrix.Diagonal((*scale, 1))), bone, mat, True)

    R = 0.045
    limb((0, 0, 0.94), (0, 0, 1.06), 0.075, 'hips', 0.07)
    limb((0, 0, 1.06), (0, 0, 1.28), 0.07, 'spine', 0.075)
    limb((0, 0, 1.28), (0, 0, 1.50), 0.075, 'chest', 0.062)
    ball((0, 0, 0.94), 0.078, 'hips')
    ball((0, 0, 1.06), 0.071, 'spine')
    ball((0, 0, 1.28), 0.076, 'chest')
    ball((0, 0, 1.50), 0.064, 'chest')
    limb((-0.17, 0, 1.46), (0.17, 0, 1.46), 0.05, 'chest')
    limb((-0.09, 0, 0.94), (0.09, 0, 0.94), 0.055, 'hips')
    limb((0, 0, 1.48), (0, 0, 1.60), 0.036, 'neck')
    ball((0, 0, 1.72), 0.155, 'head', u=24, v=16)
    for sx in (1, -1):
        ball((0.055 * sx, -0.139, 1.745), 0.022, 'eyes', mat=1, u=10, v=6, scale=(1, 0.5, 1.6))
    for s, sx in SIDES:
        for part in ('upperarm', 'forearm', 'thigh', 'shin'):
            _, head, tail = BONES[f'{part}.{s}']
            limb(head, tail, R, f'{part}.{s}')
            ball(head, R * 1.1, f'{part}.{s}')
        ball(BONES[f'hand.{s}'][1], R * 1.1, f'hand.{s}')
        ball((0.20 * sx, 0, 0.87), 0.06, f'hand.{s}', scale=(0.75, 1, 1.15))
        ball(BONES[f'foot.{s}'][1], R * 1.1, f'foot.{s}')
        ball((0.09 * sx, -0.085, 0.05), 0.05, f'foot.{s}', scale=(1.0, 2.3, 0.95))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    body.parent = arm
    body.modifiers.new('Armature', 'ARMATURE').object = arm

    # ---------------- Animation ----------------
    pb = arm.pose.bones
    for b in pb:
        b.rotation_mode = 'QUATERNION'
    rest = {n: arm_data.bones[n].matrix_local.to_3x3() for n in BONE_NAMES}
    AX = {'X': Vector((1, 0, 0)), 'Y': Vector((0, 1, 0)), 'Z': Vector((0, 0, 1))}

    def rot(bone, **deg):
        """Drehung in Figur-Achsen relativ zum Elternknochen (X quer, Y hinten, Z oben).
        Haengende Knochen (Arme, Beine): X negativ = nach vorn heben, Knie beugen = X positiv.
        Stehende Knochen (Huefte, Rumpf, Kopf): X positiv = nach vorn beugen / nicken.
        Y: Arm seitlich abspreizen = L negativ / R positiv. Z positiv = nach links drehen."""
        q = Quaternion()
        for ax in 'ZXY':
            if ax in deg:
                q = q @ Quaternion(AX[ax], math.radians(deg[ax]))
        pb[bone].rotation_quaternion = (rest[bone].inverted() @ q.to_matrix() @ rest[bone]).to_quaternion()

    def clip(name, frames, pose_fn):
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

    def drop(h):                       # Huefte absenken (Knochen-Y = oben)
        pb['hips'].location = (0, -h, 0)

    def arms(ux=0, fx=0, uy=0, fy=0, side='LR'):
        for s, sx in SIDES:
            if s in side:
                rot(f'upperarm.{s}', X=ux, Y=uy * -sx)
                rot(f'forearm.{s}', X=fx, Y=fy * sx)

    # ---- Stehen / Gehen ----
    def idle(u):
        k = S(u * TAU)
        rot('chest', X=1.2 * k)
        rot('head', X=-1.0 * k)
        arms(ux=-2, fx=-8, uy=4 + 1.2 * k)

    def walk_base(u, arm_r=True):
        for s, ph in (('L', 0.0), ('R', 0.5)):
            p = (u + ph) * TAU
            rot(f'thigh.{s}', X=-24 * S(p) - 4)
            rot(f'shin.{s}', X=max(0.0, 46 * S(p - 1.9)) + 5)
            rot(f'foot.{s}', X=-8 * S(p - 0.6))
            q = (u + ph + 0.5) * TAU
            if s == 'L' or arm_r:
                arms(ux=-22 * S(q), fx=-14 - 10 * max(0.0, S(q)), uy=4, side=s)
        rot('hips', Z=5 * S(u * TAU))
        rot('chest', Z=-8 * S(u * TAU), X=3)
        rot('head', Z=3 * S(u * TAU), X=-2)
        drop(0.02 - 0.022 * C(u * 2 * TAU))

    def walk(u):
        walk_base(u)

    def gehen_arm_vor(u):              # rechter Arm nach vorn (Gelaender / Laterne)
        walk_base(u, arm_r=False)
        rot('upperarm.R', X=-38, Y=10)
        rot('forearm.R', X=-58)

    def wiegen(u):                     # auf der Waage, Blick nach unten
        k = S(u * TAU)
        rot('spine', X=6)
        rot('head', X=30 + 2 * k)
        arms(ux=-4, fx=-10, uy=6)

    def festhalten(u):                 # Arme hoch, haelt Faeden fest
        k = S(u * TAU * 3)
        arms(ux=-158 + 2 * k, fx=-14, uy=14)
        rot('head', X=-16)
        rot('spine', X=-4 + 1 * k)
        for s, _ in SIDES:
            rot(f'thigh.{s}', X=-12)
            rot(f'shin.{s}', X=22)
        drop(0.03)

    def streiten(u):
        a, b = S(u * TAU * 2), S(u * TAU * 2 + 2.0)
        rot('upperarm.L', X=-70 + 30 * a, Y=-20)
        rot('forearm.L', X=-60 - 30 * a)
        rot('upperarm.R', X=-60 + 35 * b, Y=25)
        rot('forearm.R', X=-70 - 25 * b)
        rot('spine', X=8 + 4 * a, Z=6 * S(u * TAU))
        rot('head', X=-6 * b, Z=5 * a)

    def winken(u):
        k = S(u * TAU * 2)
        rot('upperarm.R', Y=150, X=-10)
        rot('forearm.R', Y=-25 * k - 10)
        rot('upperarm.L', Y=-5, X=-3)
        rot('forearm.L', X=-10)
        rot('head', Z=-6, Y=4 * k)
        rot('chest', Y=-3)

    # ---- Liegen (der Renderer legt die Figur hin: "vorn" wird "oben") ----
    def liegen(u):
        k = S(u * TAU)
        arms(ux=-3, fx=-6, uy=9)
        rot('spine', X=-1.2 * k)
        rot('chest', X=-1.5 * k)
        rot('head', X=1.0 * k)
        for s, sx in SIDES:
            rot(f'thigh.{s}', Y=4 * -sx)

    def liegen_wach(u):                # Haende auf dem Bauch, Kopf dreht hin und her
        k = S(u * TAU)
        arms(ux=-14, uy=36, fy=-104)
        rot('head', Z=14 * k, X=3)
        rot('chest', X=-1.5 * S(u * TAU * 2))
        rot('foot.L', X=10 * S(u * TAU * 3))
        rot('foot.R', X=10 * S(u * TAU * 3 + 2))
        for s, sx in SIDES:
            rot(f'thigh.{s}', Y=4 * -sx)

    def aufschrecken(u):               # aus dem Liegen hochfahren
        k = smooth(u, 0.04, 0.16)
        tr = S(u * TAU * 14) * max(0.0, 1 - u * 2.2) * k
        rot('hips', X=64 * k)
        for s, sx in SIDES:
            rot(f'thigh.{s}', X=-64 * k, Y=4 * -sx)
        arms(ux=-3 + 38 * k, fx=-6 - 12 * k, uy=9 + 14 * k)
        rot('chest', X=6 * k + 2 * tr)
        rot('head', X=-6 * k, Z=20 * S(u * TAU * 1.5) * smooth(u, 0.3, 0.5))

    # ---- Sitzen ----
    def sitz_beine(spread=0):
        for s, sx in SIDES:
            rot(f'thigh.{s}', X=-88, Y=spread * -sx)
            rot(f'shin.{s}', X=88)
        drop(0.43)

    def sitzen(u):
        k = S(u * TAU)
        sitz_beine()
        arms(ux=-28, fx=-48, uy=5)
        rot('chest', X=1.2 * k)
        rot('head', X=-2 + 1.5 * k, Z=6 * S(u * TAU * 0.5))

    def sitzen_druecken(u):            # 1 Zyklus: greifen, druecken, Stromschlag, zurueck
        sitz_beine()
        r = smooth(u, 0.08, 0.36) - smooth(u, 0.72, 0.95)
        j = max(0.0, 1 - abs(u - 0.5) / 0.16) if u > 0.4 else 0.0
        z = S(u * TAU * 9) * j
        rot('spine', X=9 * r - 16 * j)
        rot('chest', X=5 * r - 8 * j, Z=5 * z)
        rot('head', X=-14 * j, Z=8 * z)
        rot('upperarm.R', X=-(28 + 44 * r) + 30 * j, Y=6 + 20 * j)
        rot('forearm.R', X=-(48 - 34 * r) - 30 * j)
        rot('upperarm.L', X=-28 + 10 * j, Y=-5 - 30 * j)
        rot('forearm.L', X=-48 - 20 * j)

    def sitzen_gruebeln(u):            # Kopf in den Haenden
        k = S(u * TAU)
        sitz_beine(spread=8)
        rot('spine', X=30 + 2 * k)
        rot('chest', X=18)
        rot('head', X=22 + 2 * k)
        arms(ux=-78, fx=-120, uy=3, fy=-8)

    def sitzen_bett(u):                # sitzt mit ausgestreckten Beinen, rechte Hand haelt etwas
        k = S(u * TAU)
        for s, sx in SIDES:
            rot(f'thigh.{s}', X=-86, Y=4 * -sx)
        drop(0.86)
        rot('spine', X=-6)
        rot('chest', X=1.2 * k)
        rot('head', X=4)
        rot('upperarm.L', X=-18, Y=-6)
        rot('forearm.L', X=-62)
        rot('upperarm.R', X=-30 + 2 * k, Y=5)
        rot('forearm.R', X=-66)

    def schreiben(u):                  # sitzt, Block auf dem Schoss, rechte Hand schreibt
        sitz_beine()
        w = S(u * TAU * 6)
        rot('spine', X=14)
        rot('chest', X=8)
        rot('head', X=30)
        rot('upperarm.L', X=-30, Y=4)
        rot('forearm.L', X=-66, Y=24)
        rot('upperarm.R', X=-34 + 2 * w, Y=-2)
        rot('forearm.R', X=-64, Y=-22 + 7 * w)

    for name, frames, fn in (
        ('Idle', 60, idle), ('Walk', 30, walk), ('GehenArmVor', 36, gehen_arm_vor), ('Wiegen', 60, wiegen),
        ('Festhalten', 45, festhalten), ('Streiten', 45, streiten), ('Winken', 40, winken),
        ('Liegen', 105, liegen), ('LiegenWach', 120, liegen_wach), ('Aufschrecken', 60, aufschrecken),
        ('Sitzen', 90, sitzen), ('SitzenDruecken', 36, sitzen_druecken), ('SitzenGruebeln', 90, sitzen_gruebeln),
        ('SitzenBett', 90, sitzen_bett), ('Schreiben', 60, schreiben),
    ):
        clip(name, frames, fn)
    for b in pb:
        b.rotation_quaternion = Quaternion()
        b.location = (0, 0, 0)
    export('figur.glb')


# =====================================================================================
# WELT  (alle Koordinaten in THREE-Konvention: x rechts, y oben, z zur Kamera)
# =====================================================================================
def T(p):
    return Vector((p[0], -p[2], p[1]))


def build_welt():
    reset()
    col = bpy.context.scene.collection
    MAT = {}

    def M(name, color=None, **kw):
        if name not in MAT:
            MAT[name] = material(name, color, **kw)
        return MAT[name]

    def link(ob, parent):
        col.objects.link(ob)
        if parent:
            ob.parent = parent
        return ob

    def E(name, pos=(0, 0, 0), parent=None, yaw=0.0):
        ob = bpy.data.objects.new(name, None)
        ob.location = T(pos)
        ob.rotation_euler = (0, 0, math.radians(yaw))
        ob.empty_display_size = 0.2
        return link(ob, parent)

    def mesh_obj(name, mat, bm, parent, smooth_faces=False):
        me = bpy.data.meshes.new(name)
        if smooth_faces:
            for f in bm.faces:
                f.smooth = True
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
        return link(bpy.data.objects.new(name, me), parent)

    def B(name, mat, lo, hi, parent=None):
        a, b = T(lo), T(hi)
        lo2 = Vector((min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)))
        hi2 = Vector((max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)))
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((lo2 + hi2) / 2) @ Matrix.Diagonal((*(hi2 - lo2), 1)))
        return mesh_obj(name, mat, bm, parent)

    def CY(name, mat, base, r, h, parent=None, axis='y', r2=None, seg=20):
        """Zylinder/Kegel ab 'base' in Richtung axis (three: 'y' hoch, 'z' zur Kamera, 'x' rechts)."""
        d = {'y': Vector((0, 0, 1)), 'z': Vector((0, -1, 0)), 'x': Vector((1, 0, 0))}[axis]
        bm = bmesh.new()
        m = Matrix.Translation(T(base) + d * h / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=m)
        return mesh_obj(name, mat, bm, parent, smooth_faces=False)

    def SP(name, mat, p, r, parent=None, scale=(1, 1, 1), u=16, v=10):
        bm = bmesh.new()
        sc = (scale[0], scale[2], scale[1])
        bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r, matrix=Matrix.Translation(T(p)) @ Matrix.Diagonal((*sc, 1)))
        return mesh_obj(name, mat, bm, parent, smooth_faces=True)

    # ---------------- Farben ----------------
    wand = M('Wand', '#3B4468'); boden = M('Boden', '#4B3F3A'); holz = M('Holz', '#7A5A3C'); holz_d = M('Holz_dunkel', '#4E382A')
    weiss = M('Weiss', '#ECE8E0'); stoff = M('Bettdecke', '#5E78B8'); kissen = M('Kissen', '#F4F1EA'); schwarz = M('Schwarz', '#14141C')
    metall = M('Metall', '#A9ABB3', rough=0.5); teppich = M('Teppich', '#8A4A52'); rot = M('Rot', '#D93A2E')

    # =========================== Set: Schlafzimmer ===========================
    sz = E('Set_Schlaf')
    B('Sz_Boden', boden, (-2.7, -0.1, -2.1), (2.7, 0, 2.6), sz)
    B('Sz_Wand_Hinten', wand, (-2.7, 0, -2.1), (2.7, 2.8, -2.0), sz)
    B('Sz_Wand_Links', wand, (-2.7, 0, -2.0), (-2.6, 2.8, 2.6), sz)
    # rechte Wand mit Tueroeffnung z 0.3..1.3
    B('Sz_Wand_Rechts_A', wand, (2.6, 0, -2.0), (2.7, 2.8, 0.3), sz)
    B('Sz_Wand_Rechts_B', wand, (2.6, 0, 1.3), (2.7, 2.8, 2.6), sz)
    B('Sz_Wand_Rechts_Sturz', wand, (2.6, 2.05, 0.3), (2.7, 2.8, 1.3), sz)
    B('Sz_Leiste', weiss, (-2.6, 0, -2.0), (2.6, 0.09, -1.97), sz)
    tuer = E('Sz_Tuer', (2.63, 0, 0.3), sz)                              # Scharnier; Blatt entlang +z, Renderer dreht (yaw)
    B('Sz_Tuerblatt', holz, (-0.02, 0.01, 0), (0.02, 2.03, 0.98), tuer)
    B('Sz_Tuergriff', metall, (-0.07, 1.0, 0.84), (0.07, 1.03, 0.94), tuer)
    # Bett: Kopf links
    B('Bett_Rahmen', holz, (-2.32, 0.14, -1.02), (-0.08, 0.38, 0.32), sz)
    B('Bett_Kopfteil', holz, (-2.42, 0.14, -1.02), (-2.32, 1.02, 0.32), sz)
    for i, (x, z) in enumerate(((-2.36, -0.96), (-2.36, 0.26), (-0.14, -0.96), (-0.14, 0.26))):
        B(f'Bett_Fuss{i}', holz_d, (x - 0.05, 0, z - 0.05), (x + 0.05, 0.14, z + 0.05), sz)
    B('Bett_Matratze', weiss, (-2.3, 0.38, -1.0), (-0.1, 0.52, 0.3), sz)
    B('Bett_Kissen', kissen, (-2.25, 0.52, -0.72), (-1.78, 0.61, 0.02), sz)
    decke = E('Bett_Decke', (-0.12, 0.52, -0.35), sz)                    # Ursprung am Fussende -> in x skalierbar
    B('Bett_Decke_Stoff', stoff, (-1.28, 0, -0.64), (0, 0.165, 0.64), decke)
    B('Bett_Decke_Umschlag', kissen, (-1.34, 0.0, -0.64), (-1.2, 0.175, 0.64), decke)
    # Nachttisch + Wecker + Lampe
    B('Nachttisch', holz_d, (-2.58, 0, 0.5), (-2.1, 0.5, 1.0), sz)
    B('Nachttisch_Schublade', holz, (-2.5, 0.28, 1.0), (-2.18, 0.44, 1.012), sz)
    B('Wecker', schwarz, (-2.5, 0.5, 0.78), (-2.2, 0.68, 0.9), sz)
    E('Wecker_Anker', (-2.35, 0.59, 0.903), sz)
    CY('Lampe_Fuss', metall, (-2.38, 0.5, 0.62), 0.025, 0.3, sz)
    CY('Lampe_Schirm', M('Lampenschirm', '#E8D8B8'), (-2.38, 0.76, 0.62), 0.13, 0.2, sz, r2=0.08)
    E('Licht_Lampe', (-2.38, 0.95, 0.62), sz)
    # Fernseher: hinten rechts, zum Bett gedreht
    tv = E('TV', (1.35, 0, -1.3), sz, yaw=-28)
    B('TV_Board', holz_d, (-0.85, 0, -0.26), (0.85, 0.48, 0.26), tv)
    B('TV_Board_Fach', schwarz, (-0.75, 0.1, 0.26), (0.75, 0.38, 0.265), tv)
    B('TV_Fuss', schwarz, (-0.2, 0.48, -0.08), (0.2, 0.52, 0.08), tv)
    B('TV_Hals', schwarz, (-0.04, 0.5, -0.03), (0.04, 0.62, 0.03), tv)
    B('TV_Gehaeuse', schwarz, (-0.72, 0.6, -0.035), (0.72, 1.44, 0.03), tv)
    E('TV_Anker', (0, 1.02, 0.033), tv)                                 # Bildschirm 1.36 x 0.76 (legt der Renderer an)
    # Fenster mit Mond
    B('Fenster_Rahmen', weiss, (-1.55, 1.0, -2.0), (-0.35, 2.2, -1.96), sz)
    B('Fenster_Glas', M('Nachthimmel', '#1B2A5A', emission=0.6), (-1.49, 1.06, -1.965), (-0.41, 2.14, -1.955), sz)
    B('Fenster_Kreuz_V', weiss, (-0.97, 1.06, -1.96), (-0.93, 2.14, -1.945), sz)
    B('Fenster_Kreuz_H', weiss, (-1.49, 1.58, -1.96), (-0.41, 1.62, -1.945), sz)
    CY('Mond', M('Mond', '#F6F0CF', emission=2.5), (-0.68, 1.86, -1.954), 0.13, 0.004, sz, axis='z', seg=28)
    B('Teppich', teppich, (-1.7, 0, 0.6), (0.9, 0.012, 2.0), sz)
    koffer = E('Koffer', (0.9, 0, 0.9), sz, yaw=18)
    B('Koffer_Koerper', M('Koffer_Farbe', '#C98A2B'), (-0.32, 0.03, -0.11), (0.32, 0.5, 0.11), koffer)
    B('Koffer_Griff', schwarz, (-0.1, 0.5, -0.02), (0.1, 0.56, 0.02), koffer)
    B('Koffer_Band', schwarz, (-0.33, 0.03, -0.115), (-0.25, 0.5, 0.115), koffer)
    # Ventilator (Loesungen)
    vent = E('Ventilator', (0.15, 0, -1.45), sz, yaw=-15)
    CY('Vent_Fuss', schwarz, (0, 0, 0), 0.2, 0.04, vent)
    CY('Vent_Stange', metall, (0, 0.04, 0), 0.02, 1.0, vent)
    CY('Vent_Korb', metall, (0, 1.12, 0.0), 0.24, 0.05, vent, axis='z', seg=24)
    rotor = E('Vent_Rotor', (0, 1.12, 0.07), vent)
    for i in range(3):
        a = i * TAU / 3
        B(f'Vent_Blatt{i}', M('Vent_Blatt', '#DDE3F0'), (-0.035, 0.02, -0.006), (0.035, 0.2, 0.006), E(f'Vent_Arm{i}', (0, 0, 0), rotor)).parent.rotation_euler = (0, a, 0)

    # =========================== Set: Labor ===========================
    lab = E('Set_Labor')
    lw = M('Labor_Wand', '#C9CED8'); lb = M('Labor_Boden', '#8E949E')
    B('Lab_Boden', lb, (-3.5, -0.1, -2.1), (3.5, 0, 2.6), lab)
    B('Lab_Wand_Hinten', lw, (-3.5, 0, -2.1), (3.5, 3.0, -2.0), lab)
    B('Lab_Wand_Links', lw, (-3.5, 0, -2.0), (-3.4, 3.0, 2.6), lab)
    B('Lab_Wand_Rechts', lw, (3.4, 0, -2.0), (3.5, 3.0, 2.6), lab)
    B('Lab_Leiste', M('Labor_Leiste', '#9AA0AC'), (-3.4, 0, -2.0), (3.4, 0.1, -1.97), lab)
    B('Tisch_Platte', weiss, (-0.22, 0.70, -0.42), (0.95, 0.75, 0.42), lab)
    for i, (x, z) in enumerate(((-0.16, -0.36), (-0.16, 0.36), (0.89, -0.36), (0.89, 0.36))):
        B(f'Tisch_Bein{i}', metall, (x - 0.025, 0, z - 0.025), (x + 0.025, 0.70, z + 0.025), lab)
    B('Stuhl_Sitz', holz, (-0.80, 0.42, -0.2), (-0.36, 0.46, 0.2), lab)
    B('Stuhl_Lehne', holz, (-0.84, 0.46, -0.2), (-0.80, 0.98, 0.2), lab)
    for i, (x, z) in enumerate(((-0.78, -0.18), (-0.78, 0.18), (-0.38, -0.18), (-0.38, 0.18))):
        B(f'Stuhl_Bein{i}', holz_d, (x - 0.02, 0, z - 0.02), (x + 0.02, 0.42, z + 0.02), lab)
    B('Knopf_Kasten', schwarz, (-0.12, 0.75, -0.02), (0.16, 0.81, 0.26), lab)
    CY('Knopf', rot, (0.02, 0.81, 0.12), 0.055, 0.035, lab)
    B('Kabel', schwarz, (0.16, 0.75, 0.11), (0.95, 0.765, 0.13), lab)
    CY('Uhr_Scheibe', weiss, (1.9, 2.1, -1.99), 0.3, 0.03, lab, axis='z', seg=32)
    CY('Uhr_Rand', schwarz, (1.9, 2.1, -1.995), 0.33, 0.02, lab, axis='z', seg=32)
    uhr = E('Uhr_Zeiger', (1.9, 2.1, -1.955), lab)                       # Renderer dreht um z
    B('Uhr_Zeiger_Stab', schwarz, (-0.012, 0, 0), (0.012, 0.25, 0.006), uhr)
    B('Lab_Lampe', M('Lab_Licht', '#FFFFFF', emission=4), (-0.8, 2.96, -0.5), (1.0, 3.0, 0.3), lab)

    # =========================== Set: Buehne (abstrakt) ===========================
    bu = E('Set_Buehne')
    B('Buehne_Boden', M('Buehne_Boden', '#D9E4F2'), (-14, -0.1, -10), (14, 0, 6), bu)

    gel = E('Prop_Gelaender')
    B('Gel_Handlauf', holz, (-5.2, 0.92, 0.30), (5.2, 0.98, 0.37), gel)
    for i in range(11):
        B(f'Gel_Pfosten{i}', holz_d, (-5 + i - 0.025, 0, 0.31), (-5 + i + 0.025, 0.92, 0.36), gel)
    B('Gel_Weg', M('Weg', '#2A3050'), (-5.4, 0, -0.55), (5.4, 0.01, 0.6), gel)

    feuer = E('Prop_Feuer')
    for i in range(4):
        a = i * 45
        lg = E(f'Scheit_Dreh{i}', (0, 0.06, 0), feuer, yaw=a)
        B(f'Scheit{i}', holz_d, (-0.38, -0.05, -0.05), (0.38, 0.05, 0.05), lg)
    for i in range(8):
        a = i * TAU / 8
        SP(f'Stein{i}', M('Stein', '#7C7F8A'), (0.5 * C(a), 0.05, 0.5 * S(a)), 0.1, feuer, scale=(1, 0.7, 1), u=8, v=5)
    fl = M('Flamme', '#FF9A2E', emission=5); fl2 = M('Flamme_innen', '#FFE27A', emission=7)
    for i, (x, z, r, h, m) in enumerate(((0, 0, 0.2, 0.62, fl), (0.13, 0.06, 0.12, 0.4, fl), (-0.12, -0.05, 0.13, 0.46, fl), (0.0, 0.02, 0.1, 0.36, fl2))):
        CY(f'Flamme{i}', m, (0, 0, 0), r, h, E(f'Flamme_Anker{i}', (x, 0.1, z), feuer), r2=0.0, seg=8)

    waage = E('Prop_Waage')
    B('Waage_Koerper', weiss, (-0.24, 0, -0.18), (0.24, 0.06, 0.18), waage)
    CY('Waage_Anzeige', schwarz, (0, 0.06, -0.1), 0.07, 0.006, waage, seg=20)

    for i, c in enumerate(('#E8623C', '#3F8FD8', '#E8B83C')):
        k = E(f'Prop_Kiste_{i + 1}')
        B(f'Kiste_{i + 1}_Koerper', M(f'Kiste_Farbe_{i + 1}', c), (-0.17, -0.17, -0.17), (0.17, 0.17, 0.17), k)
        B(f'Kiste_{i + 1}_Band', weiss, (-0.175, -0.03, -0.175), (0.175, 0.03, 0.175), k)

    SP('Prop_Blase', M('Blase', '#FFFFFF', rough=1.0), (0, 0, 0), 0.16, None, scale=(1.25, 0.9, 0.8), u=18, v=12)

    lat = E('Prop_Laterne')                                             # Ursprung = Griff oben
    B('Lat_Buegel', schwarz, (-0.012, -0.1, -0.012), (0.012, 0, 0.012), lat)
    B('Lat_Deckel', schwarz, (-0.08, -0.13, -0.08), (0.08, -0.1, 0.08), lat)
    B('Lat_Licht', M('Laterne_Licht', '#FFD27A', emission=8), (-0.055, -0.32, -0.055), (0.055, -0.13, 0.055), lat)
    B('Lat_Boden', schwarz, (-0.08, -0.35, -0.08), (0.08, -0.32, 0.08), lat)

    hut = E('Prop_Hut')                                                 # Ursprung = Unterkante, sitzt auf dem Kopf
    CY('Hut_Krempe', schwarz, (0, 0, 0), 0.24, 0.02, hut)
    CY('Hut_Kopf', schwarz, (0, 0.02, 0), 0.15, 0.2, hut, r2=0.11)

    fb = E('Prop_Fernbedienung')
    B('FB_Koerper', schwarz, (-0.025, -0.012, -0.02), (0.025, 0.012, 0.17), fb)
    B('FB_Knopf', rot, (-0.008, 0.012, 0.12), (0.008, 0.016, 0.14), fb)

    block = E('Prop_Block')
    B('Block_Papier', M('Papier', '#FFFDF2'), (-0.11, 0, -0.15), (0.11, 0.012, 0.15), block)
    for i in range(4):
        B(f'Block_Zeile{i}', M('Tinte', '#3A4A7A'), (-0.08, 0.012, -0.1 + i * 0.055), (0.05 - (i % 2) * 0.04, 0.014, -0.09 + i * 0.055), block)

    handy = E('Prop_Handy')
    B('Handy_Koerper', schwarz, (-0.07, -0.13, -0.008), (0.07, 0.13, 0.008), handy)
    B('Handy_Schirm', M('Handy_Licht', '#3FB8FF', emission=1.2), (-0.06, -0.115, 0.008), (0.06, 0.115, 0.01), handy)

    herz = E('Prop_Herz')
    hm = M('Herz', '#E8324A', emission=1.2)
    SP('Herz_L', hm, (-0.055, 0.04, 0), 0.075, herz, u=12, v=8)
    SP('Herz_R', hm, (0.055, 0.04, 0), 0.075, herz, u=12, v=8)
    CY('Herz_Spitze', hm, (0, 0.03, 0), 0.118, -0.19, herz, r2=0.0, seg=14)

    # =========================== Set: Haus (Schlussbild) ===========================
    haus = E('Set_Haus')
    B('Haus_Boden', M('Strasse', '#1C2230'), (-30, -0.1, -8), (30, 0, 14), haus)
    B('Haus_Wand', M('Haus_Fassade', '#2B3350'), (-5.2, 0, -0.4), (5.2, 8.4, 0), haus)
    B('Haus_Dach', M('Dach', '#151A2A'), (-5.5, 8.4, -0.7), (5.5, 8.8, 0.2), haus)
    B('Haus_Tuer', holz_d, (-0.5, 0, 0), (0.5, 2.1, 0.04), haus)
    dunkel = M('Fenster_dunkel', '#0E1322')
    for r in range(3):
        for c in range(4):
            x, y = -3.75 + c * 2.5, 2.9 + r * 1.9
            if r == 0 and c in (1, 2):
                x += -0.55 if c == 1 else 0.55
            B(f'Hausfenster_Rahmen_{r}{c}', weiss, (x - 0.62, y - 0.72, 0), (x + 0.62, y + 0.72, 0.03), haus)
            if (r, c) == (1, 2):
                B('Glas_TV', M('Fenster_TV', '#6FA8FF', emission=3), (x - 0.54, y - 0.64, 0.03), (x + 0.54, y + 0.64, 0.04), haus)
                E('Licht_Fenster', (x, y, 0.5), haus)
            else:
                B(f'Glas_{r}{c}', dunkel, (x - 0.54, y - 0.64, 0.03), (x + 0.54, y + 0.64, 0.04), haus)
            B(f'Hausfenster_Sprosse_{r}{c}', weiss, (x - 0.02, y - 0.64, 0.04), (x + 0.02, y + 0.64, 0.045), haus)
    CY('Haus_Mond', MAT['Mond'], (7.5, 11.5, -6), 0.9, 0.02, haus, axis='z', seg=36)
    B('Laterne_Mast', schwarz, (-7.05, 0, 1.45), (-6.95, 4.2, 1.55), haus)
    B('Laterne_Kopf', M('Strassenlicht', '#FFD9A0', emission=6), (-7.2, 4.2, 1.3), (-6.8, 4.35, 1.7), haus)
    E('Licht_Strasse', (-7, 4.1, 1.5), haus)
    export('welt.glb')


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    build_figur()
    build_welt()
