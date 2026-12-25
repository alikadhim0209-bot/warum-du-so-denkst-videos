"""Three invented adults for the realism look test: 'lena' (28), 'karim' (45), 'ruth' (70).
CAST holds pure data (shape targets, expression, recommended skin/eyes/hair, outfit, pose);
build_cast_member(key) turns it into a Human.  No side effects on import."""
import math, os
import numpy as np, bpy
from mathutils import Matrix, Vector, Euler, Quaternion
import human as H
from common import simple_mat

CAST = {
 'lena': dict(
    age=28, sex='female', height=1.70,
    macro=dict(gender=0.0, age=.525, muscle=.48, weight=.50, height=.54, proportions=.62, cupsize=.42, firmness=.55,
               race=dict(caucasian=.93, asian=.07)),
    detail={'mouth/mouth-lowerlip-height': 0.08, 'nose/nose-volume': -0.08, 'nose/nose-scale-vert': -0.08, 
      # skull / jaw
      'head/head-oval': 0.5, 'head/head-invertedtriangular': 0.3, 'head/head-scale-horiz': -0.15, 'head/head-fat': -0.15, 'head/head-scale-depth': .15,
      'head/head-trans-in': .04, 'forehead/forehead-scale-vert': -0.12, 'forehead/forehead-temple': .10, 'forehead/forehead-nubian': 0.18,
      'chin/chin-width': -0.32, 'chin/chin-height': -0.10, 'chin/chin-prominent': 0.06, 'chin/chin-cleft': 0.05, 'chin/chin-jaw-drop': .0, 'chin/chin-bones': -0.35,
      # cheeks
      'cheek/l-cheek-bones': 0.3, 'cheek/r-cheek-bones': 0.24, 'cheek/l-cheek-volume': 0.18, 'cheek/r-cheek-volume': 0.23,
      'cheek/l-cheek-inner': .12, 'cheek/r-cheek-inner': .05,
      # eyes
      'eyes/l-eye-scale': 0.08, 'eyes/r-eye-scale': 0.1, 'eyes/l-eye-height2': 0.18, 'eyes/r-eye-height2': 0.13, 'eyes/l-eye-height3': -.05, 'eyes/r-eye-height3': 0.0,
      'eyes/l-eye-corner2': .12, 'eyes/r-eye-corner2': .02, 'eyes/l-eye-eyefold-angle': -.15, 'eyes/r-eye-eyefold-angle': -.30,
      'eyes/l-eye-eyefold-convex': .15, 'eyes/r-eye-eyefold-convex': .28, 'eyes/l-eye-bag': 0.08, 'eyes/r-eye-bag': 0.03, 'eyes/l-eye-push1': -.05, 'eyes/r-eye-trans': .06,
      'eyebrows/eyebrows-trans': 0.1, 'eyebrows/eyebrows-angle': 0.45,
      # nose
      'nose/nose-hump': 0.1, 'nose/nose-point': 0.04, 'nose/nose-point-width': .22, 'nose/nose-width1': -.10, 'nose/nose-width2': .12, 'nose/nose-width3': -0.05,
      'nose/nose-flaring': .10, 'nose/nose-base': .10, 'nose/nose-trans-out': .05, 'nose/nose-scale-depth': .06, 'nose/nose-nostrils-width': .08,
      # mouth
      'mouth/mouth-scale-horiz': .22, 'mouth/mouth-upperlip-volume': 0.12, 'mouth/mouth-lowerlip-volume': 0.15, 'mouth/mouth-upperlip-height': 0.05,
      'mouth/mouth-cupidsbow': .15, 'mouth/mouth-philtrum-volume': .12, 'mouth/mouth-laugh-lines': 0, 'mouth/mouth-dimples': -.2, 'mouth/mouth-trans-in': .05,
      # ears, neck, body
      'ears/l-ear-wing': -.38, 'ears/r-ear-wing': -.28, 'ears/l-ear-lobe': .1, 'ears/r-ear-scale': -.06,
      'neck/neck-scale-horiz': -.35, 'neck/neck-scale-vert': -.08, 'hip/hip-scale-horiz': .12, 'stomach/stomach-tone': -.10,
      'torso/torso-scale-horiz': -.12, 'armslegs/l-hand-fingers-diameter': .1, 'armslegs/r-hand-fingers-diameter': .1},
    expression={'mouth-elevation': .12, 'mouth-corner-puller': 0.8, 'mouth-parling': 0.25, 'mouth-retraction': .10, 'eye-left-slit': 0.16, 'eye-right-slit': 0.2,
                'eye-left-closure': 0.0, 'eye-right-closure': .02, 'eyebrows-left-inner-up': 0.34, 'eyebrows-right-inner-up': 0.42, 'eyebrows-right-up': .06, 'nose-left-elevation': .05},
    skin='young_caucasian_female', eyes='green', brows='eyebrow002', lashes='eyelashes01',
    hair=dict(style='shoulder length, loose waves, off-centre part, a few flyaways', proxy='long01', colour='dark honey blonde', rgb=(.23, .125, .055), roughness=.35),
    skin_notes='light, warm undertone, sparse freckles over nose and cheeks, slight cheek and nose-tip redness'),
 'karim': dict(
    age=45, sex='male', height=1.79,
    macro=dict(gender=1, age=.70, muscle=.56, weight=.62, height=.52, proportions=.45, race=dict(caucasian=.72, african=.10, asian=.18)),
    detail={
      'head/head-rectangular': .25, 'head/head-oval': .15, 'head/head-square': .10, 'head/head-fat': .18, 'head/head-scale-depth': .10, 'head/head-age': .50,
      'head/head-trans-out': .05, 'forehead/forehead-temple': -.05, 'forehead/forehead-nubian': -.10, 'forehead/forehead-scale-vert': .10,
      'chin/chin-width': .20, 'chin/chin-prominent': .10, 'chin/chin-bones': .20, 'chin/chin-jaw-drop': .18, 'neck/neck-double': .22,
      'cheek/l-cheek-bones': .22, 'cheek/r-cheek-bones': .32, 'cheek/l-cheek-volume': .12, 'cheek/r-cheek-volume': .02, 'cheek/l-cheek-trans': -.15, 'cheek/r-cheek-trans': -.22,
      'eyes/l-eye-scale': -0.14, 'eyes/r-eye-scale': -0.2, 'eyes/l-eye-height2': -0.1, 'eyes/r-eye-height2': 0, 'eyes/l-eye-height1': -.10, 'eyes/r-eye-height3': -.15,
      'eyes/l-eye-corner2': -.18, 'eyes/r-eye-corner2': -.08, 'eyes/l-eye-eyefold-angle': -.35, 'eyes/r-eye-eyefold-angle': -.22,
      'eyes/l-eye-eyefold-convex': .35, 'eyes/r-eye-eyefold-convex': .22, 'eyes/l-eye-bag': .38, 'eyes/r-eye-bag': .48, 'eyes/l-eye-push1': -.12, 'eyes/r-eye-push1': -.10,
      'eyebrows/eyebrows-trans': -.05, 'eyebrows/eyebrows-angle': .45,
      'nose/nose-hump': .42, 'nose/nose-width1': .12, 'nose/nose-width2': .15, 'nose/nose-width3': .22, 'nose/nose-point-width': .20, 'nose/nose-point': -.15, 'nose/nose-scale-vert': .10,
      'nose/nose-volume': .18, 'nose/nose-flaring': .15, 'nose/nose-trans-in': .10, 'nose/nose-scale-depth': .15, 'nose/nose-septumangle': -.15,
      'mouth/mouth-scale-horiz': .22, 'mouth/mouth-upperlip-volume': -.12, 'mouth/mouth-lowerlip-volume': .05, 'mouth/mouth-laugh-lines': .55, 'mouth/mouth-angles': -.05,
      'mouth/mouth-trans-out': .06, 'mouth/mouth-philtrum-volume': .1,
      'ears/l-ear-wing': -.36, 'ears/r-ear-wing': -.44, 'ears/l-ear-lobe': .35, 'ears/r-ear-lobe': .25, 'ears/l-ear-scale': 0.02, 'ears/r-ear-scale': -0.02,
      'stomach/stomach-tone': -.30, 'stomach/stomach-pregnant': .10, 'torso/torso-vshape': -.10, 'neck/neck-scale-horiz': .12, 'armslegs/l-hand-scale': .05, 'armslegs/r-hand-scale': .05},
    expression={'eyebrows-left-inner-up': .42, 'mouth-corner-puller': 0.45, 'mouth-compression': 0, 'eye-left-slit': .08, 'eye-right-slit': .04, 'eye-left-closure': 0, 'eye-right-closure': 0,
                'eyebrows-left-down': 0.0, 'eyebrows-right-down': 0.0, 'eyebrows-right-inner-up': .52},
    skin='middleage_caucasian_male', eyes='darkbrown', brows='eyebrow008', lashes='eyelashes01',
    hair=dict(style='short, slightly receding, brushed back', proxy='short02', colour='near-black with greying temples', rgb=(.018, .013, .010), roughness=.4, beard='short full beard, 4-8 mm, grey flecks on the chin'),
    skin_notes='olive to light brown (multiply texture by about .80,.66,.54), visible pores, darker under-eye area'),
 'ruth': dict(
    age=70, sex='female', height=1.64,
    macro=dict(gender=0.0, age=.845, muscle=.42, weight=.36, height=.50, proportions=.42, cupsize=.45, firmness=.25, race=dict(caucasian=1.)),
    detail={'forehead/forehead-nubian': 0.18, 
      'head/head-oval': 0.45, 'head/head-diamond': .15, 'head/head-age': .55, 'head/head-fat': -.18, 'head/head-scale-horiz': -0.1, 'head/head-trans-in': .05,
      'forehead/forehead-scale-vert': .06, 'forehead/forehead-temple': -.20,
      'chin/chin-width': -0.3, 'chin/chin-prominent': 0.1, 'chin/chin-height': -0.22, 'chin/chin-jaw-drop': 0.1, 'chin/chin-bones': -0.35, 'neck/neck-double': .15,
      'cheek/l-cheek-bones': .42, 'cheek/r-cheek-bones': .32, 'cheek/l-cheek-volume': -0.05, 'cheek/r-cheek-volume': 0.05, 'cheek/l-cheek-trans': -0.1, 'cheek/r-cheek-trans': -0.18, 'cheek/l-cheek-inner': -.15,
      'eyes/l-eye-scale': -0.1, 'eyes/r-eye-scale': -0.07, 'eyes/l-eye-height2': 0.08, 'eyes/r-eye-height2': 0, 'eyes/l-eye-height3': -0.05, 'eyes/r-eye-height3': -0.12,
      'eyes/l-eye-corner2': -.15, 'eyes/r-eye-corner2': -.28, 'eyes/l-eye-eyefold-angle': -0.35, 'eyes/r-eye-eyefold-angle': -0.28, 'eyes/l-eye-eyefold-convex': .35, 'eyes/r-eye-eyefold-convex': .50,
      'eyes/l-eye-bag': .45, 'eyes/r-eye-bag': .35, 'eyes/l-eye-bag-height': .1, 'eyebrows/eyebrows-trans': 0.05, 'eyebrows/eyebrows-angle': .25,
      'nose/nose-hump': .22, 'nose/nose-point': -0.12, 'nose/nose-width1': -.08, 'nose/nose-width3': .10, 'nose/nose-scale-vert': 0, 'nose/nose-septumangle': -.25, 'nose/nose-point-width': .12, 'nose/nose-trans-out': .08, 'nose/nose-volume': .08,
      'mouth/mouth-scale-horiz': 0.12, 'mouth/mouth-upperlip-volume': -0.25, 'mouth/mouth-lowerlip-volume': -0.12, 'mouth/mouth-upperlip-height': -.25, 'mouth/mouth-lowerlip-height': -.15, 'mouth/mouth-laugh-lines': .6, 'mouth/mouth-trans-in': .06, 'mouth/mouth-philtrum-volume': -.15,
      'ears/l-ear-lobe': .32, 'ears/r-ear-lobe': .26, 'ears/l-ear-scale': .05, 'ears/r-ear-scale': .02, 'ears/r-ear-wing': -.50, 'ears/l-ear-wing': -.58,
      'neck/neck-scale-horiz': -.08, 'torso/torso-trans-forward': .10, 'armslegs/l-hand-fingers-diameter': -.05},
    expression={'mouth-parling': 0.12, 'mouth-corner-puller': 0.85, 'mouth-upward-retraction': 0.05, 'mouth-retraction': .12, 'eye-left-slit': 0.18, 'eye-right-slit': 0.15, 'eye-left-closure': .02, 'eye-right-closure': .05,
                'eyebrows-left-up': .10, 'eyebrows-right-up': .08, 'eyebrows-left-inner-up': .45, 'eyebrows-right-inner-up': .55, 'neck-platysma': .08},
    skin='old_caucasian_female', eyes='blue', brows='eyebrow006', lashes='eyelashes01',
    hair=dict(style='short silver bob / pixie with volume, side part', proxy='short01', colour='silver white with darker nape', rgb=(.62, .60, .57), roughness=.4),
    skin_notes='pale pink, age spots on temples and hands, crow\'s feet, lip lines'),
}

POSES = {
 # weight on her left leg, right knee soft; satchel carried in the right hand, left arm hanging relaxed
 'lena': dict(stance='L', hip_roll=4.5, hip_yaw=-6, chest=(2, -1.5, 3), neck=(3, 0, 5), head=(-2, 5, 6), eyes=(0, -4),
   foot_L=(.085, .0, 9), foot_R=(-.13, -.055, -22), clav_L=(0, 3, 0), clav_R=(0, -1, 4),
   arm_L=dict(target=(.115, -.075, -.485), pole=(.35, 1, 0), hand=dict(dir=(.0, -.30, -1), palm=(-1, .05, .0), curl=(16, 22, 27, 32), thumb=(8, 12, 14), thumb_in=8)),
   arm_R=dict(target=(-.130, -.045, -.480), pole=(-.30, 1, 0), hand=dict(dir=(-.05, -.12, -1), palm=(1, .12, .0), curl=(62, 66, 70, 74), joints=(.75, 1.35, .75), thumb=(16, 20, 26), thumb_in=22))),
 # weight on his right leg, left arm hanging relaxed, right hand holds a coffee cup at belly height
 'karim': dict(stance='R', hip_roll=3.5, hip_yaw=5, chest=(1, 1, -4), neck=(2, 0, -5), head=(1, -2, -5), eyes=(0, 3),
   foot_L=(.16, -.06, 24), foot_R=(-.095, .0, -10), clav_L=(0, 2, 0), clav_R=(0, -3, 0),
   arm_L=dict(target=(.125, -.070, -.520), pole=(.35, 1, 0), hand=dict(dir=(.0, -.24, -1), palm=(-1, -.10, .0), curl=(18, 25, 30, 34), thumb=(8, 12, 14), thumb_in=8)),
   arm_R=dict(target=(.050, -.275, -.320), pole=(-.6, 1, -.6), hand=dict(dir=(.55, -.80, .10), palm=(.80, .55, .0), curl=(40, 42, 44, 46), joints=(.75, 1.05, .8), thumb=(14, 16, 18), thumb_in=34))),
 # weight on her left leg, hands loosely folded in front holding the handbag handle, head slightly tilted
 'ruth': dict(stance='L', hip_roll=2.5, hip_yaw=-4, chest=(5, 0, 4), neck=(7, -1, 3), head=(-7, 4, 5), eyes=(0, -3),
   foot_L=(.080, .0, 12), foot_R=(-.105, -.035, -18), clav_L=(0, 4, 3), clav_R=(0, -4, -3),
   arm_L=dict(target=(-.075, -.235, -.345), pole=(.9, .9, -.2), hand=dict(dir=(-.80, -.42, -.42), palm=(-.25, .85, -.35), curl=(30, 34, 38, 42), thumb=(8, 10, 12), thumb_in=14)),
   arm_R=dict(target=(.090, -.245, -.375), pole=(-.9, .9, -.2), hand=dict(dir=(.78, -.40, -.48), palm=(.25, .85, -.35), curl=(46, 50, 54, 58), thumb=(14, 14, 18), thumb_in=20))),
}
for _k, _v in POSES.items(): CAST[_k]['pose'] = _v

def _basic_materials(h, spec):
    """Placeholder skin/eye/teeth/brow/lash materials (the lead replaces them)."""
    T = H.tex
    tint = {'karim': (.80, .66, .54, 1)}.get(h.name)
    m = simple_mat(h.name+'_skin', T('skin_'+spec['skin']), rough=.46)
    nt = m.node_tree; p = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); p.inputs['Subsurface Weight'].default_value = .12
    p.inputs['Subsurface Radius'].default_value = (1, .35, .18); p.inputs['Subsurface Scale'].default_value = .008
    if tint:
        l = p.inputs['Base Color'].links[0]; src = l.from_socket; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
        mx.inputs[0].default_value = 1; nt.links.new(src, mx.inputs[6]); mx.inputs[7].default_value = tint; nt.links.new(mx.outputs[2], p.inputs['Base Color'])
    def put(k, mat):
        if k in h.parts: h.parts[k].data.materials.clear(); h.parts[k].data.materials.append(mat)
    put('body', m); put('eyes', simple_mat(h.name+'_eyes', T('eyes_'+spec['eyes']), rough=.08, alpha=True)); put('teeth', simple_mat(h.name+'_teeth', T('teeth_teeth_base'), alpha=True, rough=.3))
    put('tongue', simple_mat(h.name+'_tongue', T('tongue_tongue01'), rough=.4)); put('brows', simple_mat(h.name+'_brows', T('eyebrows_'+spec['brows']), alpha=True, rough=.7))
    put('lashes', simple_mat(h.name+'_lashes', T('eyelashes_'+spec['lashes']), alpha=True, rough=.7))

def build_body(key):
    """Naked rigged body + eyes/teeth/brows/lashes in rest pose with expression and placeholder materials."""
    s = CAST[key]; child = s['macro'].get('child', False); assert s['macro']['age'] >= .5 or child
    h = H.Human(key, macro=s['macro'], detail=s['detail'], expression=s['expression']); h.spec = s
    h.standard_parts(brows=s['brows'], lashes=s['lashes']); _basic_materials(h, s)
    if child: import wardrobe; _hide_body(h, wardrobe.Body(h))           # a child exists only dressed: everything under the clothes is masked from the start
    return h

# ------------------------------------------------------------------ posing (FK in rest-world axes + analytic two-bone IK)
def _frame(d, hinge):
    d = d.normalized(); z = (hinge-d*hinge.dot(d)).normalized(); y = z.cross(d); return Matrix((d, y, z)).transposed()
def _axis(ax, deg): return Matrix.Rotation(math.radians(deg), 3, ax)
def _eul(r): return Euler([math.radians(x) for x in r], 'XYZ').to_matrix()

class Poser:
    """Collects accumulated rotations D[bone] (rest space -> posed) and writes them to the rig."""
    def __init__(self, h):
        self.h = h; self.b = h.rig.data.bones; self.D = {}; self.local = {}; self.root_loc = Vector((0, 0, 0))
        self.order = []
        def rec(b): self.order.append(b.name); [rec(c) for c in b.children]
        [rec(b) for b in self.b if b.parent is None]
    def head(self, n): return self.b[n].head_local.copy()
    def parentD(self, n): p = self.b[n].parent; return self.Dof(p.name) if p else Matrix.Identity(3)
    def Dof(self, n):
        if n in self.D: return self.D[n]
        return self.parentD(n) @ self.local.get(n, Matrix.Identity(3))
    def pos(self, n):
        b = self.b[n]
        if b.parent is None: return self.head(n)+self.root_loc
        return self.pos(b.parent.name)+self.Dof(b.parent.name) @ (self.head(n)-self.head(b.parent.name))
    def rot(self, n, r): self.local[n] = r if isinstance(r, Matrix) else _eul(r); self.D.pop(n, None)
    def two_bone(self, a, b, c, target, pole, rest_hinge=None, extra=(), twist=0.):
        """a=upper bone, b=lower bone, c=end bone; pole = direction the elbow/knee points to."""
        A, B, C = self.head(a), self.head(b), self.head(c); u, l = B-A, C-B; H0 = self.pos(a); t = Vector(target)-H0
        L1, L2 = u.length, l.length; d = min(t.length, (L1+L2)*.9995); td = t.normalized()
        ca = max(-1, min(1, (L1*L1+d*d-L2*L2)/(2*L1*d))); p = Vector(pole); p = (p-td*p.dot(td)).normalized()
        K = H0+td*(L1*ca)+p*(L1*math.sqrt(1-ca*ca)); E = H0+td*d
        hinge_t = p.cross(td); rh = rest_hinge or u.cross(l)
        if rh.length < 1e-6: rh = Vector((1, 0, 0))
        if rest_hinge is None and False: pass
        self.D[a] = _frame(K-H0, hinge_t) @ _frame(u, rh).transposed(); self.D[b] = _frame(E-K, hinge_t) @ _frame(l, rh).transposed()
    def write(self, frame=None, loc_frame=True):
        for n in self.order:
            pb = self.h.rig.pose.bones[n]; B = pb.bone.matrix_local.to_3x3(); R = self.parentD(n).transposed() @ self.Dof(n)
            pb.rotation_mode = 'QUATERNION'; q = (B.transposed() @ R @ B).to_quaternion()
            if q.w < 0: q.negate()
            pb.rotation_quaternion = q
            if pb.bone.parent is None: pb.location = B.transposed() @ self.root_loc
            if frame is not None:
                pb.keyframe_insert('rotation_quaternion', frame=frame)
                if pb.bone.parent is None: pb.keyframe_insert('location', frame=frame)
        bpy.context.view_layer.update()

def _hand(P, S, spec):
    """Orient the wrist (finger direction + palm normal), spread the twist over the forearm, curl the fingers."""
    w = P.head('wrist'+S); f = (P.head('finger3-1'+S)-w).normalized(); across = (P.head('finger2-1'+S)-P.head('finger5-1'+S)).normalized()
    palm = f.cross(across).normalized() * (1 if S == '.R' else -1)
    # palm direction check: the fingertips of a relaxed hand bend towards the palm
    tip = P.b['finger3-3'+S].tail_local-P.head('finger3-1'+S)
    if (tip-f*tip.dot(f)).dot(palm) < 0: palm = -palm
    if 'dir' in spec:
        D = _frame(Vector(spec['dir']), Vector(spec['palm'])) @ _frame(f, palm).transposed(); Dl = P.Dof('lowerarm01'+S)
        rel = (Dl.transposed() @ D).to_quaternion(); ax = (P.head('wrist'+S)-P.head('lowerarm01'+S)).normalized()
        v = Vector((rel.x, rel.y, rel.z)); tw = 2*math.atan2(v.dot(ax), rel.w); tw = (tw+math.pi) % (2*math.pi)-math.pi
        P.rot('lowerarm01'+S, P.parentD('lowerarm01'+S).transposed() @ Dl @ Matrix.Rotation(tw*.22, 3, ax)); P.rot('lowerarm02'+S, Matrix.Rotation(tw*.42, 3, ax)); P.D['wrist'+S] = D
    c = spec.get('curl', (12, 20, 26, 32)); jn = spec.get('joints', (1., 1.25, .8)); sp = spec.get('spread', 0)
    for i, a in enumerate(c):
        for j in range(3):
            n = f'finger{i+2}-{j+1}{S}'; b = P.b[n]; d = (b.tail_local-b.head_local).normalized(); axis = d.cross(palm).normalized()
            R = Matrix.Rotation(math.radians(a*jn[j]), 3, axis)
            if j == 0 and sp: R = Matrix.Rotation(math.radians(sp*(i-1.5)), 3, palm) @ R
            P.rot(n, R)
    t = spec.get('thumb', (10, 12, 14)); o = spec.get('thumb_in', 12)
    for j in range(3):
        n = f'finger1-{j+1}{S}'; b = P.b[n]; d = (b.tail_local-b.head_local).normalized(); side = (palm*.45-across).normalized(); axis = d.cross(side).normalized()
        R = Matrix.Rotation(math.radians(t[j]), 3, axis)
        if j == 0: R = Matrix.Rotation(math.radians(o), 3, d.cross(palm).normalized()) @ R
        P.rot(n, R)

def solve_pose(h, p, sole=None):
    """Pose dict -> Poser.  Keys (degrees / metres, character's left = +X, facing -Y):
    stance 'L'|'R' (weight leg), shift, hip_roll, hip_yaw, chest (rx,ry,rz), neck, head (relative Euler), clav_L/R,
    foot_L/R (x, y, yaw) , knee, arm_L/arm_R dict(target=(x,y,z) relative to that shoulder, pole=, hand={dir,palm,curl,thumb,thumb_in}), eyes (rx,rz)."""
    P = Poser(h); sole = h.spec.get('sole', .022) if sole is None else sole; st = '.'+p.get('stance', 'L'); fr = '.R' if st == '.L' else '.L'
    sg = 1 if st == '.L' else -1
    hr = p.get('hip_roll', 4)*sg      # stance side up
    P.D['root'] = _eul((p.get('hip_pitch', 0), -hr, p.get('hip_yaw', 0)))
    ch = Vector(p.get('chest', (0, 0, 0))); undo = Vector((-p.get('hip_pitch', 0), hr*1.35, -p.get('hip_yaw', 0)*.6))
    for n, k in (('spine05', .1), ('spine04', .25), ('spine03', .25), ('spine02', .25), ('spine01', .15)): P.rot(n, tuple((ch+undo)*k))
    nk = Vector(p.get('neck', (0, 0, 0))); P.rot('neck01', tuple(nk*.3)); P.rot('neck02', tuple(nk*.35)); P.rot('neck03', tuple(nk*.35)); P.rot('head', p.get('head', (0, 0, 0)))
    ex = p.get('eyes', (0, 0))
    for S in ('.L', '.R'): P.rot('eye'+S, (ex[0], 0, ex[1]))
    # legs
    feet = {}
    for S in ('.L', '.R'):
        x, y, yaw = p['foot_'+S[1]]; q = P.head('foot'+S); D = _axis('Z', yaw); feet[S] = (Vector((x, y, q.z+sole)), D)
    a, b, c = (P.head(n+st) for n in ('upperleg01', 'lowerleg01', 'foot')); full = ((b-a).length+(c-b).length)*p.get('stretch', .994)
    H0 = P.pos('upperleg01'+st); T = feet[st][0]; off = Vector((sg*p.get('shift', .02), p.get('fore', .0), 0))
    if not p.get('sit'): want = Vector((T.x-sg*p.get('over', .045), T.y+.015, 0)); dx, dy = want.x-T.x, want.y-T.y; want.z = T.z+math.sqrt(full*full-dx*dx-dy*dy); P.root_loc = P.root_loc+(want-H0)
    else: P.root_loc = Vector((0, p.get('hip_y', 0), p.get('seat', .46)+p.get('hip_up', .105)))-(P.pos('upperleg01.L')+P.pos('upperleg01.R'))/2      # sitting: hips over the seat point (used by actors.py)
    for S in ('.L', '.R'):
        T, D = feet[S]; fwd = D @ Vector((0, -1, 0)); a = P.head('lowerleg01'+S)-P.head('upperleg01'+S)
        P.two_bone('upperleg01'+S, 'lowerleg01'+S, 'foot'+S, T, fwd+Vector((0, 0, .9 if p.get('sit') else .02)), rest_hinge=Vector((0, -1, 0)).cross(a.normalized())); P.D['foot'+S] = D
    # arms
    for S in ('.L', '.R'):
        s = 1 if S == '.L' else -1; P.rot('clavicle'+S, p.get('clav_'+S[1], (0, 4*s, 0))); q = p['arm_'+S[1]]
        T = P.pos('upperarm01'+S)+Vector(q['target'])
        P.two_bone('upperarm01'+S, 'lowerarm01'+S, 'wrist'+S, T, Vector(q.get('pole', (.3*s, 1, -.2)))); _hand(P, S, q.get('hand', {}))
    return P

def rest_pose(h, frame=None): P = Poser(h); P.write(frame); return P
def pose_member(h, pose=None, frame=None):
    """Apply CAST pose (or a pose dict) to the rig, feet flat on z=0."""
    P = solve_pose(h, pose or h.spec['pose']); P.write(frame); return P

# ------------------------------------------------------------------ outfits
def _shoes(h, W, model, color, tex=True, **k):
    ob = h.proxy('shoes_'+model, 'shoes', sub=2); h.spec['sole'] = -min(v.co.z for v in ob.data.vertices)
    ob.data.materials.append(W.leather_mat(h.name+'_shoe', color, image=H.tex('outfit_'+model) if tex else None, **k)); return ob
def _hide_body(h, B, neck_dz=.0, wrist=.055, waist=None):
    """mask everything under the clothes except head, neck, hands"""
    N0 = B.J['neck01']; co = B.co; arm = B.arm['.L']+B.arm['.R']+B.hand; m = np.zeros(len(co), bool); m |= (co[:, 2] < N0[2]+neck_dz-.02+.55*(co[:, 1]-N0[1])) & (arm < .3)
    for S in ('.L', '.R'):
        E, W_ = B.J['lowerarm01'+S], B.J['wrist'+S]; d = (W_-E)/np.linalg.norm(W_-E); s = 1 if S == '.L' else -1; m |= (s*co[:, 0] > 0) & (arm >= .3) & ((co-W_) @ d < -wrist)
    h.hide(np.nonzero(m)[0])

def dress(h, cache=True, fuzz=1.):
    """Builds and simulates the outfit of a cast member (first call: minutes per person, afterwards cached in realtest/cache)."""
    import wardrobe as W; B = W.Body(h); s = h.spec; O = s['outfit']; hz = B.J['upperleg01.L'][2]; N0 = B.J['neck01']; wa = B.arm['.L']+B.arm['.R']; G = {}
    sho = _shoes(h, W, *O['shoes'][:2], **O['shoes'][2]); torso = np.clip(1-B.headw-B.hand, 0, 1)
    mk = lambda *a, **k: W.make_garment(h, B, *a, cache=cache, **k)
    # --- trousers
    t = O['trousers']; ztop = hz+t['spec'].get('waist', .075)
    G['trousers'] = g = mk('trousers', lambda **k: W.trouser_shell(h, B, 'trousers', h.col, **k), t['spec'], lambda: W.collider(h, B, extra=[sho]), t['fabric'], pin=lambda co, hd: W._ss(ztop-.06, ztop-.03, co[:, 2]), self_col=False, margin=.003, inner=[], fabric_over=t.get('over'))
    co = g.rest0; k = W._ss(.13, .02, np.abs(co[:, 2]-(hz-.17)))*(co[:, 1] < -.02); kn = W._ss(.09, .0, np.abs(co[:, 2]-B.J['lowerleg01.L'][2]))*(co[:, 1] < -.04)*.7; W._attr(g.ob.data, 'fade', np.maximum(k, kn)*.45); W.finish_cloth(h, g.ob, .0014, .022); W.set_mat(g.ob, W.fabric_mat(h.name+'_trousers', **t['mat']))
    # --- jumper
    t = O['top']; body0 = W._body_bvh(h, B)[0]; knit = t['fabric'] == 'knit'
    hemz = hz-t['spec']['length']; sleeve = lambda co: np.abs(co[:, 0]) > abs(B.J['lowerarm01.L'][0])
    G['top'] = g = mk('top', lambda **k: W.top_shell(h, B, 'top', h.col, **k), t['spec'], lambda: W.collider(h, B, inflate=.007*(B.leg > .3)), t['fabric'],
        pin=lambda co, hd: np.maximum(W._ss(.035, .008, hd)*(co[:, 2] > N0[2]-.09)*(np.abs(co[:, 0]) < .14), t.get('cuff_pin', 0)*W._ss(.045, .010, hd)*sleeve(co)), tag=['cp', t['cuff_pin']] if t.get('cuff_pin') else None, shrink=lambda co, hd: W._ss(t['rib']+.012, t['rib']-.004, hd)*(sleeve(co) | (co[:, 2] < hemz+.1)), self_col='coat' not in O, **t.get('sim', {}), shrink_max=t.get('shrink', .16), grow=t.get('grow', .02), inner=[body0, G['trousers'].bvh], margin=.0045, limit=(.0016, .0045, 12), spread=25, fabric_over=t.get('over'))
    W.finish_cloth(h, g.ob, .0030, .0, hem_factor=1.01); mt = W.fabric_mat(h.name+'_top', rib_w=t['rib'], **t['mat']); W.set_mat(g.ob, mt); c = t['collar']
    nb = W.neckband(h, g, B, body_bvh=body0, **dict(dict(thick=.0034), **c)); W.set_mat(nb, W.fabric_mat(h.name+'_band', **dict(t['mat'], kind='rib')))
    if 'shirt' in O: sc = W.shirt_collar(h, g, B, body0, under=[W.bvh_posed(h, nb), g.bvh] if O['shirt']['spec'].get('tuck') else None, over=None if O['shirt']['spec'].get('tuck') else [W.bvh_posed(h, nb), g.bvh], **{k: v for k, v in O['shirt']['spec'].items() if k != 'tuck'}); W.set_mat(sc, W.fabric_mat(h.name+'_shirt', **O['shirt']['mat']))
    # --- coat
    if 'coat' in O:
        t = O['coat']; sp = dict(t['spec']); fr = t.get('front'); infl = .008*torso*(1-B.leg)+.012*(B.leg > .3)+t.get('arm_infl', .007)*np.clip(wa, 0, 1); he = t.get('hip_ease', 0); infl = np.maximum(infl, he*W._ss(hz-.30, hz-.12, B.co[:, 2])*W._ss(hz+.16, hz+.04, B.co[:, 2])*(wa+B.hand < .2)) if he else infl; zb = N0[2]-t['break_'] if fr else 0
        def front(z, sg): z = np.asarray(z); z1 = N0[2]-.03; return fr[0]+fr[1]*W._ss(zb+.05, hz-.2, z)+(fr[2]-fr[0])*np.clip((z-zb)/(z1-zb), 0, 1)**.9+(.006*sg)
        sk = (hz+.05, sp.pop('hem'), sp.pop('flare'), sp.pop('extra')); drop = (B.hand > .3) & (B.co[:, 0]*(1 if t.get('pocket_hand') == '.L' else -1) > 0) if t.get('pocket_hand') else None
        def wa_at(co): return np.array([wa[[j for _, j, _ in B.kd.find_n(p, 3)]].mean() for p in co])
        def wfix(co, w):                                                                  # skirt of the coat follows pelvis and thighs only softly
            z = W._ss(hz+.02, hz-.10, co[:, 2])*(np.abs(co[:, 0]) < .34)*(co[:, 2] < hz+.05)
            r = np.zeros_like(w); r[:, B.ix['root']] = .8; r[:, B.ix['upperleg01.L']] = .2*W._ss(-.08, .08, co[:, 0]); r[:, B.ix['upperleg01.R']] = .2*(1-W._ss(-.08, .08, co[:, 0])); return w*(1-z[:, None])+r*z[:, None]
        def coat_col():
            fric = t.get('over', {}).get('friction', 8.)
            if not fr: return W.collider(h, B, inflate=infl+.016*torso*(1-B.leg), drop=drop, thick=.004, friction=fric, smooth=40)        # closed coat: the jumper is invisible, its hem must not print through
            tc = W.trunk_copy(h, G['top']); c = W.collider(h, B, inflate=infl, drop=drop, thick=.004, extra=[tc], friction=fric); bpy.data.objects.remove(tc); return c
        G['coat'] = g = mk('coat', lambda **k: W.top_shell(h, B, 'coat', h.col, skirt=sk, front=front if fr else None, **k), dict(sp, _sk=0) if 0 else sp, coat_col, 'coat',
            pin=lambda co, hd: np.maximum.reduce([W._ss(.05, .015, hd)*(co[:, 2] > N0[2]-.055)*(np.abs(co[:, 0]) < .15)*(co[:, 1] > N0[1]-.035), sleeve(co)*(t.get('sleeve_pin', (.15, .60))[0]+t.get('sleeve_pin', (.15, .60))[1]*W._ss(.07, .03, hd)), (wa_at(co) > .5)*t.get('arm_pin', .06)]), pin_k=8., inner=([G['top'].trunk, body0] if t.get('free_sleeve') else [G['top'].bvh])+[G['trousers'].bvh] if fr else [body0, G['trousers'].bvh], margin=.0065, fabric_over=dict(dict(bend=15., damp=10), **t.get('over', {})), smooth=3, limit=t.get('limit', (.0011, .0030, 30)), spread=60, **t.get('sim', {}), wfix=wfix, tag=[*([] if fr else ['c2']), *([t['sleeve_pin'], t.get('arm_pin')] if 'sleeve_pin' in t else []), 't2', sk, fr, t.get('break_'), t.get('pocket_hand')]+([he] if he else [])+([t['arm_infl']] if 'arm_infl' in t else []))
        tp = G['top']; ta = tp.W[:, [B.ix[b+S] for S in ('.L', '.R') for b in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist')]].sum(1); tr = tp.rest0; back = (ta < .6) & (tr[:, 2] < N0[2]-(.09 if fr else .03)) & ((tr[:, 1] > t.get('back_y', .02)) | (not fr)); wd = np.min([np.linalg.norm(tr-B.J['wrist'+S_], axis=1) for S_ in ('.L', '.R')], 0); W.mask_part(tp.ob, (((ta > O['top']['hide_sleeves']) if O['top'].get('hide_sleeves') else np.zeros(len(ta), bool)) | (ta > .6) & ((W._get(tp.ob.data, 'rib_d') > .036) | (wd > .10) | (not fr)) | back | ((W.poking(tp.posed, tp.E, g, edge=.055, grow=1) & (ta > .32) & (W._get(tp.ob.data, 'rib_d') > .036)) if t.get('free_sleeve') else np.zeros(len(ta), bool))) & ~((np.abs(tr[:, 0]) < t.get('keep_x', 0)) & (tr[:, 1] < 0)))
        W.finish_cloth(h, g.ob, .0030, .032, hem_factor=1.35); mc = W.fabric_mat(h.name+'_coat', **t['mat']); W.set_mat(g.ob, mc)
        if fr: W.set_mat(W.tailored_collar(h, g, B, front, zb, N0[2], [body0, W.bvh_posed(h, nb)], **t.get('lapel', {})), mc)
        elif t.get('collar', True): W.set_mat(W.stand_collar(h, g, B, body0, **t.get('lapel', {})), mc)
        yf = -.16
        for i, q in enumerate(t.get('pockets', ())): W.set_mat(W.patch(h, g, f'pocket{i}', (q[0], yf, hz+q[1]), q[2], q[3], tilt=q[4], thick=.0032, off=.004, flap=.002), mc)
        if t.get('placket'): W.set_mat(W.placket(h, g, B, **t['placket']), mc)
        if t.get('buttons'): x, z0, dz, n, r = t['buttons']; W.set_mat(W.buttons(h, g, 'buttons', [(x, yf, z0+hz-dz*i) for i in range(n)], r=r, off=t.get('button_off', .005)), W.horn_mat(h.name+'_horn', t.get('horn', (.035, .02, .012))))
    outer = G.get('coat', G['top']); h.garments = G; h.body_info = B
    if 'scarf' in O:
        t = O['scarf']; _, bp = W._body_bvh(h, B); lap = h.parts.get('lapels'); st = [(bp, B.faces), (outer.posed, outer.faces), (G['top'].posed, G['top'].faces)]
        if lap: dg = bpy.context.evaluated_depsgraph_get(); st.append((np.array([lap.matrix_world @ v.co for v in lap.evaluated_get(dg).data.vertices]), [tuple(p.vertices) for p in lap.evaluated_get(dg).data.polygons]))
        W.scarf(h, B, outer, st, W.fabric_mat(h.name+'_scarf', **t['mat']), cache=cache, **t['spec'])
    if 'cup' in O: W.coffee_cup(h, **O['cup'])
    if O.get('bag', [''])[0] == 'shoulder': W.shoulder_bag(h, [outer], B, mat=W.leather_mat(h.name+'_bag', O['bag'][1], stitch=.005, wear=.12, grain=1200), **O['bag'][2])
    if O.get('bag', [''])[0] == 'carry': W.carried_bag(h, W.leather_mat(h.name+'_bag', O['bag'][1], stitch=.005, wear=.12, grain=1200), **O['bag'][2])
    if O.get('bag', [''])[0] == 'hand': W.hand_bag(h, outer, W.leather_mat(h.name+'_bag', O['bag'][1], stitch=.005, wear=.12, grain=1200), **O['bag'][2])
    if fuzz:                                                                               # protruding fibres (wool coat, knitwear, scarf) above the hip: soft silhouettes in portraits
        for part, src, ln, dn, lift in (('top', 'top', .0022, 16, 0), ('collar', 'top', .0022, 22, 0), ('coat', 'coat', .0017, 11, 0), ('lapels', 'coat', .0017, 13, .0030), ('scarf', 'scarf', .0036, 30, .0022)):
            if part in h.parts and src in O:
                q = O[src]['mat']; f = O[src].get('fuzz', 1.); W.cloth_fuzz(h, part, dn*fuzz*(1.6 if f > 1 else 1), ln*f, color=tuple(x*1.35+.006 for x in q['color']), z_min=hz+.05, lift=lift, seed=len(part)+int(h.spec['age']))
    _hide_body(h, B, neck_dz=O.get('neck_dz', 0.), wrist=O.get('wrist_hide', .055))
    ph = O.get('coat', {}).get('pocket_hand')
    if ph: fw = sum(B.W[:, B.ix[b]] for b in B.ix if b.startswith('finger') and b.endswith(ph)); h.hide(np.nonzero(fw > .35)[0])   # fingers are inside the pocket
    return G

def build_cast_member(key, clothes=True, pose=True, cache=True, fuzz=1.):
    """Human with body, eyes, teeth, brows, lashes, clothes, props; posed, feet on z=0.  h.spec = CAST[key], h.garments = simulated garments.
    fuzz: density factor of the protruding cloth fibres (0 = off, e.g. for distant group shots)."""
    import wardrobe; h = build_body(key)
    if clothes: dress(h, cache, fuzz)
    if pose: pose_member(h)
    return h

OUTFITS = {
 'lena': dict(
   shoes=('shoes03', (.035, .018, .010), dict(rough=.38)),
   trousers=dict(fabric='denim', spec=dict(hem=.022, hem_r=.071, ease_t=.013, ease_w=.007, waist=.085, voxel=.0095), mat=dict(kind='denim', color=(.016, .040, .115), color2=(.16, .21, .29), wash=.30, stitch=(.012, .019), stitch_color=(.42, .22, .07), sheen=.12)),
   top=dict(fabric='knit', fuzz=1.5, rib=.055, shrink=.20, grow=.045, over=dict(bend=.8), sim=dict(f_pose=24, f_end=60), spec=dict(length=.095, cuff=.022, ease_t=.028, ease_a=.018, neck=(.020, .36), voxel=.0095), collar=dict(height=.046, fold=.040, gap=.006), mat=dict(kind='knit', color=(.62, .53, .41), color2=(.45, .36, .26), melange=.25, sheen=.5)),
   coat=dict(front=(.012, .008, .070), break_=.34, spec=dict(hem=.50, flare=.075, extra=.020, ease_t=.038, ease_a=.022, cuff=.006, neck=(.020, .50), voxel=.0100), sim=dict(f_pose=26, f_end=62),
     mat=dict(kind='wool', color=(.285, .185, .108), color2=(.175, .105, .058), stitch=(.007,), sheen=.16), pockets=((.155, -.02, .155, .055, 6), (-.155, -.02, .155, .055, -6)), buttons=(.036, .175, .11, 2, .0125), horn=(.06, .03, .014)),
   bag=('carry', (.045, .018, .010), dict(side='.R'))),
 'karim': dict(
   shoes=('shoes01', (.045, .022, .012), dict(rough=.34)),
   trousers=dict(fabric='twill', spec=dict(hem=.040, hem_r=.082, knee_r=.086, ease_t=.018, ease_w=.008, waist=.08, voxel=.0098), mat=dict(kind='twill', color=(.040, .038, .038), color2=(.022, .021, .022), stitch=(.03,), sheen=.15)),
   top=dict(fabric='fine', rib=.045, shrink=.16, grow=.055, over=dict(bend=.5), sim=dict(f_pose=24, f_end=58), spec=dict(length=.095, cuff=.010, ease_t=.030, ease_a=.013, neck=(.004, .55), voxel=.0095), collar=dict(height=.020, gap=.0165), mat=dict(kind='knit', color=(.030, .042, .075), color2=(.055, .07, .11), tile=.031, depth=.0012, melange=.4, sheen=.35)),
   shirt=dict(spec=dict(on_neck=True, raise_=.014, stand=.030, fall=.040, spread=.012, lean=.10, thick=.0011, close=.0004, tuck=True), mat=dict(kind='poplin', color=(.60, .66, .76), color2=(.80, .82, .85), stitch=(.005,), sheen=.05, seams=False)),
   coat=dict(lapel=dict(lapel=.092, fall=.066), front=(.014, .010, .076), break_=.36, free_sleeve=True, arm_infl=.006, limit=(.0009, .0026, 60), over=dict(friction=4.), spec=dict(hem=.52, flare=.035, extra=.024, ease_t=.038, ease_a=.024, cuff=.0, neck=(.020, .50), voxel=.0104), sim=dict(f_pose=38, f_end=70, quality=8),
     mat=dict(kind='wool', color=(.062, .060, .062), color2=(.026, .026, .029), stitch=(.007,), sheen=.14), pockets=((.215, .005, .165, .034, 68), (-.215, .005, .165, .034, -68)), buttons=(-.038, .19, .115, 2, .0125)),
   cup=dict()),
 'ruth': dict(
   shoes=('shoes03', (.022, .012, .010), dict(rough=.36)),
   trousers=dict(fabric='twill', spec=dict(hem=.042, hem_r=.080, knee_r=.080, ease_t=.019, ease_w=.009, waist=.08, voxel=.0095), mat=dict(kind='twill', color=(.085, .080, .078), color2=(.05, .047, .046), stitch=(.03,), sheen=.2)),
   top=dict(fabric='fine', rib=.045, shrink=.12, grow=.02, spec=dict(length=.075, cuff=.004, ease_t=.018, ease_a=.013, neck=(.004, .55), voxel=.0095), collar=dict(height=.040, gap=.005), mat=dict(kind='knit', color=(.50, .45, .38), tile=.021, depth=.0007, sheen=.35)),
   coat=dict(spec=dict(hem=.47, flare=.045, extra=.026, ease_t=.046, ease_a=.029, cuff=.0, neck=(.020, .55), voxel=.0102), arm_infl=.011, limit=(.0009, .0026, 60), over=dict(friction=2.5), sim=dict(f_pose=42, f_end=74, quality=8), mat=dict(kind='wool', color=(.070, .014, .020), color2=(.030, .006, .009), stitch=(.007,), sheen=.16),
     collar=False, pockets=((.150, -.03, .15, .05, 6), (-.150, -.03, .15, .05, -6)), placket=dict(x=.035, width=.07), buttons=(.005, .16, .105, 4, .0135), button_off=.011),
   scarf=dict(mat=dict(kind='rib', color=(.43, .25, .065), color2=(.30, .15, .035), tile=.050, depth=.0022, melange=.35, sheen=.5, seams=False), spec=dict(height=.25, rx=.112, ry=.130, tail=(.045, .315, .165))),
   bag=('hand', (.020, .012, .010), dict(size=(.25, .10, .17)))),
}
for _k, _v in OUTFITS.items(): CAST[_k]['outfit'] = _v

# ------------------------------------------------------------------ idle animation
def _noise(rng, n_oct=3):
    """smooth 1D noise t(seconds) -> about -1..1, sum of slow incommensurate sines"""
    f = rng.uniform(.06, .32, 5); p = rng.uniform(0, 6.28, 5); a = 1/(1+np.arange(5)*.5); a /= a.sum(); return lambda t: float(np.sum(a*np.sin(2*np.pi*f*t+p)))*1.6
IDLE_KEYS = {'blink': {'eye-left-closure': .93, 'eye-right-closure': .93}, 'smile_more': {'mouth-corner-puller': .30, 'eye-left-slit': .10, 'eye-right-slit': .12, 'mouth-parling': .08}}   # pass as keys= to hair.lashes / hair.brows
def face_key(h, name, ex):
    """expression shape key on body, lashes and brows (stock proxies) at once; animate all with set_face_key"""
    ks = [h.shape_key(name, ex)]; D = h.express(ex)-h.V0; sk = h.body.data.shape_keys.key_blocks; co = np.empty(13380*3, 'f4'); sk[0].data.foreach_get('co', co)
    sk[name].data.foreach_set('co', (co.reshape(-1, 3)+H.to_bl(D)[:13380]).astype('f4').ravel())                       # relative to the actual mesh: keeps lip / lid corrections of skin.py
    for part, file in (('lashes', 'eyelashes_'+h.spec['lashes']), ('brows', 'eyebrows_'+h.spec['brows'])):
        ob = h.parts.get(part)
        if ob is None or ob.type != 'MESH': continue
        if ob.data.shape_keys and name in ob.data.shape_keys.key_blocks: ks.append(ob.data.shape_keys.key_blocks[name]); continue     # made by hair.py (keys=IDLE_KEYS)
        p = H.read_pack('proxies/'+file+'.pack'); ref = p['refs'].reshape(-1, 3).astype(np.int64); w = p['weights'].reshape(-1, 3)
        if len(ref) != len(ob.data.vertices): continue                                 # replaced by the hair module (use its keys= argument)
        d = (D[ref]*w[..., None]).sum(1); d = H.to_bl(d); co = np.empty(len(ref)*3, 'f4'); ob.data.vertices.foreach_get('co', co)
        if not ob.data.shape_keys: ob.shape_key_add(name='Basis')
        k = ob.shape_key_add(name=name); k.data.foreach_set('co', (co.reshape(-1, 3)+d).astype('f4').ravel()); k.value = 0; ks.append(k)
    return ks
def _key_all(ks, v, f):
    for k in ks: k.value = v; k.keyframe_insert('value', frame=f)

def idle_animation(h, start, end, seed=1, fps=30, amount=1., step=3, blinks=True, saccades=True, pose=None):
    """Alive standing: breathing (chest expansion, clavicles), tiny weight shift with planted feet, slow head movement, micro smile, blinks.
    Clothes follow through their rig weights.  Returns the list of blink frames.  Keys: rig bones, shape keys 'blink' and 'smile_more'."""
    rng = np.random.default_rng(seed); N = [_noise(rng) for _ in range(9)]; base = pose or h.spec['pose']; period = rng.uniform(3.6, 4.6) if h.spec['age'] < 60 else rng.uniform(3.2, 3.8); ph = rng.uniform(0, 1); pb = h.rig.pose.bones
    for n in ('spine01', 'spine02'):
        for c in h.rig.data.bones[n].children: c.inherit_scale = 'NONE'
    gaze = []; t = rng.uniform(.6, 1.6)                                                # saccade targets, held for 1-3 s
    g = (0., 0.); 
    while t < (end-start)/fps+1: gaze.append((t, g)); g = (rng.normal(0, .8), rng.normal(0, 1.8)); t += rng.uniform(1.0, 3.0)
    def look(t):
        q = (0., 0.)
        for a, b in gaze:
            if t >= a: q = b
        return q
    for f in list(range(start, end, step))+[end]:
        t = (f-start)/fps; c = (t/period+ph) % 1; br = (0.5-0.5*math.cos(math.pi*min(1, c/.42))) if c < .42 else (0.5+0.5*math.cos(math.pi*min(1, (c-.42)/.50))); a = amount; p = dict(base)
        p['over'] = base.get('over', .045)+a*.0045*N[0](t*.8); p['hip_yaw'] = base.get('hip_yaw', 0)+a*.5*N[1](t); p['hip_roll'] = base.get('hip_roll', 4)+a*.35*N[2](t)
        ch = base.get('chest', (0, 0, 0)); p['chest'] = (ch[0]-a*.9*br+a*.4*N[3](t), ch[1]+a*.4*N[4](t), ch[2]+a*.7*N[1](t+1))
        nk = base.get('neck', (0, 0, 0)); p['neck'] = (nk[0]+a*(.5*br+.8*N[5](t)), nk[1]+a*.5*N[6](t), nk[2]+a*1.2*N[7](t)); hd = base.get('head', (0, 0, 0)); p['head'] = (hd[0]+a*1.0*N[5](t+.4), hd[1]+a*.8*N[6](t+.3), hd[2]+a*1.6*N[7](t+.25))
        for S, s in (('L', 1), ('R', -1)): cl = base.get('clav_'+S, (0, 4*s, 0)); p['clav_'+S] = (cl[0], cl[1]-s*.7*br*a, cl[2])
        if saccades: e = base.get('eyes', (0, 0)); q = look(t); p['eyes'] = (e[0]+q[0]*a, e[1]+q[1]*a-a*1.0*N[7](t+.25))
        solve_pose(h, p).write(f)
        for n, k in (('spine01', .010), ('spine02', .007)): pb[n].scale = (1+k*br*a, 1, 1+1.8*k*br*a); pb[n].keyframe_insert('scale', frame=f)
    fr = []
    if blinks:
        ks = face_key(h, 'blink', IDLE_KEYS['blink']); f = start+int(rng.uniform(.5, 1.8)*fps); _key_all(ks, 0, start)
        while f < end-8: [_key_all(ks, v, f+d) for d, v in ((0, 0), (2, .85), (3, 1), (4, .9), (7, .25), (10, 0))]; fr.append(f+3); f += int(rng.uniform(1.8, 4.8)*fps)
        ks = face_key(h, 'smile_more', IDLE_KEYS['smile_more'])
        for f in list(range(start, end, 15))+[end]: _key_all(ks, max(0, min(1, .35+.45*N[8]((f-start)/fps*.7)))*amount, f)
    return fr
