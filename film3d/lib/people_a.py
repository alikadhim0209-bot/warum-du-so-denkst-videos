"""People of the film kit, part A: jonas (31, slim, friendly but a bit slick) and viktor (60, boss type).
CAST_EXTRA / OUTFITS_EXTRA are merged by actors.py (format documented there).  Invented persons, no likeness intended."""

_JONAS = dict(
    age=31, sex='male', height=1.83,
    macro=dict(gender=1, age=.555, muscle=.50, weight=.40, height=.56, proportions=.62, race=dict(caucasian=1.)),
    detail={
      # long, narrow head with a clear jaw line and a slightly receding temple
      'head/head-oval': .30, 'head/head-rectangular': .35, 'head/head-invertedtriangular': .15, 'head/head-fat': -.32, 'head/head-scale-horiz': -.22, 'head/head-scale-vert': .12, 'head/head-scale-depth': .12, 'head/head-back-scale-depth': .15,
      'forehead/forehead-scale-vert': .10, 'forehead/forehead-temple': -.12, 'forehead/forehead-nubian': -.05,
      'chin/chin-width': -.12, 'chin/chin-height': .16, 'chin/chin-prominent': .22, 'chin/chin-bones': .18, 'chin/chin-cleft': .25, 'chin/chin-jaw-drop': .06,
      'cheek/l-cheek-bones': .34, 'cheek/r-cheek-bones': .22, 'cheek/l-cheek-volume': -.30, 'cheek/r-cheek-volume': -.18, 'cheek/l-cheek-inner': -.12, 'cheek/r-cheek-inner': -.05, 'cheek/l-cheek-trans': .10, 'cheek/r-cheek-trans': .02,
      # rather close, slightly hooded eyes, one a little lower
      'eyes/l-eye-scale': -.06, 'eyes/r-eye-scale': -.12, 'eyes/l-eye-height2': .02, 'eyes/r-eye-height2': -.10, 'eyes/l-eye-height3': .05, 'eyes/r-eye-height1': -.06, 'eyes/l-eye-corner2': .10, 'eyes/r-eye-corner2': -.02, 'eyes/r-eye-trans': .08, 'eyes/l-eye-trans': -.04,
      'eyes/l-eye-eyefold-angle': -.10, 'eyes/r-eye-eyefold-angle': -.25, 'eyes/l-eye-eyefold-convex': .20, 'eyes/r-eye-eyefold-convex': .34, 'eyes/l-eye-bag': .16, 'eyes/r-eye-bag': .10, 'eyes/l-eye-push1': -.06, 'eyes/r-eye-push1': -.10,
      'eyebrows/eyebrows-trans': -.12, 'eyebrows/eyebrows-angle': .10,
      # long straight nose with a small bump, narrow bridge
      'nose/nose-hump': .26, 'nose/nose-scale-vert': .12, 'nose/nose-width1': -.12, 'nose/nose-width2': -.10, 'nose/nose-width3': -.08, 'nose/nose-point': .10, 'nose/nose-point-width': -.12, 'nose/nose-volume': -.10, 'nose/nose-flaring': -.05, 'nose/nose-scale-depth': .04, 'nose/nose-septumangle': .05, 'nose/nose-trans-in': .03,
      'mouth/mouth-scale-horiz': .26, 'mouth/mouth-upperlip-volume': -.02, 'mouth/mouth-upperlip-height': .02, 'mouth/mouth-lowerlip-volume': .16, 'mouth/mouth-cupidsbow': .20, 'mouth/mouth-philtrum-volume': .15, 'mouth/mouth-laugh-lines': .20, 'mouth/mouth-dimples': .25, 'mouth/mouth-trans-in': .05,
      'ears/l-ear-wing': -.48, 'ears/r-ear-wing': -.54, 'ears/l-ear-lobe': -.10, 'ears/r-ear-lobe': -.05, 'ears/l-ear-scale': .06, 'ears/r-ear-scale': .10,
      'neck/neck-scale-horiz': -.18, 'neck/neck-scale-vert': .12, 'torso/torso-vshape': .10, 'stomach/stomach-tone': .10, 'armslegs/l-hand-fingers-length': .08, 'armslegs/r-hand-fingers-length': .08},
    expression={'mouth-corner-puller': .42, 'mouth-retraction': .06, 'eye-left-slit': .10, 'eye-right-slit': .16, 'eyebrows-left-up': .06, 'eyebrows-right-up': .14, 'eyebrows-left-inner-up': .20, 'eyebrows-right-inner-up': .24, 'nose-right-elevation': .04},
    skin='young_caucasian_male', eyes='green', brows='eyebrow008', lashes='eyelashes01',
    hair=dict(style='short, brushed up and to the side', proxy='short02', colour='mid brown', rgb=(.09, .05, .028), roughness=.36),
    # weight on the left leg, easy stance, arms hanging, head slightly tilted
    pose=dict(stance='L', hip_roll=4, hip_yaw=-4, chest=(0, -1, 3), neck=(2, 0, 3), head=(-1, 3, 3), eyes=(0, -3),
      foot_L=(.095, .0, 10), foot_R=(-.15, -.05, -20), clav_L=(0, 2, 0), clav_R=(0, -2, 2),
      arm_L=dict(target=(.085, -.060, -.530), pole=(.35, 1, 0), hand=dict(dir=(.0, -.24, -1), palm=(-1, -.05, .0), curl=(18, 24, 29, 34), thumb=(8, 12, 14), thumb_in=8)),
      arm_R=dict(target=(-.085, -.090, -.525), pole=(-.35, 1, 0), hand=dict(dir=(.0, -.30, -1), palm=(1, -.05, .0), curl=(22, 28, 32, 36), thumb=(10, 12, 14), thumb_in=8))))
_JONAS_LOOK = dict(
    skin=dict(tone='light', brightness=.86, stubble=.55, redness=.50, oiliness=.38, under_eye=.38, moles=.6, freckles=.05, age_wrinkles=.16, seed=31, hair_color=(.045, .026, .016)),
    hair=dict(style='short_side', color=(.80, .16), seed=12, sweep=-1, top=.054, side=.017, fade=0, back=.25, vol=1.1, density=1.3),
    brows=dict(color=(.93, .10), density=1.25, thickness=1.15, seed=7), lashes=dict(length=.8), eyes=dict(color='hazel'), beard=dict(style='stubble', color=(.78, .18), seed=5, density=.8), fuzz=1)

_VIKTOR = dict(
    age=60, sex='male', height=1.84,
    macro=dict(gender=1, age=.80, muscle=.56, weight=.80, height=.55, proportions=.36, race=dict(caucasian=1.)),
    detail={
      # broad square skull, jowls, heavy brow
      'head/head-square': .16, 'head/head-rectangular': .08, 'head/head-oval': .22, 'head/head-fat': .42, 'head/head-age': .42, 'head/head-scale-horiz': .12, 'head/head-scale-depth': .12, 'head/head-back-scale-depth': -.08,
      'forehead/forehead-scale-vert': .16, 'forehead/forehead-temple': .06, 'forehead/forehead-nubian': -.28,
      'chin/chin-width': .20, 'chin/chin-height': .02, 'chin/chin-prominent': .16, 'chin/chin-bones': .22, 'chin/chin-jaw-drop': .30, 'chin/chin-cleft': .10, 'neck/neck-double': .42,
      'cheek/l-cheek-bones': .10, 'cheek/r-cheek-bones': .20, 'cheek/l-cheek-volume': .34, 'cheek/r-cheek-volume': .46, 'cheek/l-cheek-trans': -.34, 'cheek/r-cheek-trans': -.24, 'cheek/l-cheek-inner': .10,
      # small, deep-set eyes with heavy lids and bags
      'eyes/l-eye-scale': -.20, 'eyes/r-eye-scale': -.26, 'eyes/l-eye-height2': -.10, 'eyes/r-eye-height2': -.18, 'eyes/l-eye-height3': -.10, 'eyes/r-eye-height3': -.05, 'eyes/l-eye-corner2': -.26, 'eyes/r-eye-corner2': -.34, 'eyes/l-eye-trans': .06,
      'eyes/l-eye-eyefold-angle': -.42, 'eyes/r-eye-eyefold-angle': -.55, 'eyes/l-eye-eyefold-convex': .55, 'eyes/r-eye-eyefold-convex': .42, 'eyes/l-eye-bag': .55, 'eyes/r-eye-bag': .66, 'eyes/l-eye-bag-height': .12, 'eyes/l-eye-push1': -.25, 'eyes/r-eye-push1': -.22,
      'eyebrows/eyebrows-trans': -.30, 'eyebrows/eyebrows-angle': -.05,
      # strong, fleshy, slightly aquiline nose
      'nose/nose-hump': .48, 'nose/nose-scale-vert': .06, 'nose/nose-scale-depth': .12, 'nose/nose-scale-horiz': .14, 'nose/nose-width1': .22, 'nose/nose-width2': .26, 'nose/nose-width3': .30, 'nose/nose-point': -.12, 'nose/nose-point-width': .45, 'nose/nose-volume': .25, 'nose/nose-flaring': .22, 'nose/nose-septumangle': -.20, 'nose/nose-base': -.10,
      'mouth/mouth-scale-horiz': .28, 'mouth/mouth-upperlip-volume': -.38, 'mouth/mouth-upperlip-height': -.30, 'mouth/mouth-lowerlip-volume': -.08, 'mouth/mouth-angles': -.18, 'mouth/mouth-laugh-lines': .75, 'mouth/mouth-philtrum-volume': -.05, 'mouth/mouth-trans-in': .04,
      'ears/l-ear-scale': -.10, 'ears/r-ear-scale': -.14, 'ears/l-ear-lobe': .24, 'ears/r-ear-lobe': .18, 'ears/l-ear-wing': -.52, 'ears/r-ear-wing': -.42,
      'neck/neck-scale-horiz': .28, 'neck/neck-scale-vert': -.12, 'stomach/stomach-tone': -.45, 'stomach/stomach-pregnant': .24, 'torso/torso-scale-horiz': .10, 'armslegs/l-hand-scale': .10, 'armslegs/r-hand-scale': .10, 'armslegs/l-hand-fingers-diameter': .20, 'armslegs/r-hand-fingers-diameter': .20},
    expression={'mouth-corner-puller': .16, 'mouth-compression': .12, 'eye-left-slit': .16, 'eye-right-slit': .22, 'eyebrows-left-down': .10, 'eyebrows-right-down': .04, 'eyebrows-left-inner-up': .10, 'eyebrows-right-inner-up': .14, 'eyebrows-right-up': .08},
    skin='old_caucasian_male', eyes='grey', brows='eyebrow008', lashes='eyelashes01',
    hair=dict(style='short grey, receding temples, combed back', proxy='short01', colour='steel grey', rgb=(.42, .41, .40), roughness=.4),
    # square, planted stance, chest out, arms hanging
    pose=dict(stance='R', hip_roll=2, hip_yaw=3, chest=(-2, 0, -2), neck=(3, 0, -2), head=(0, -1, -3), eyes=(0, 2),
      foot_L=(.17, -.045, 20), foot_R=(-.125, .0, -14), clav_L=(0, 1, 2), clav_R=(0, -1, -2),
      arm_L=dict(target=(.105, -.070, -.515), pole=(.35, 1, 0), hand=dict(dir=(.0, -.26, -1), palm=(-1, -.10, .0), curl=(20, 26, 31, 35), thumb=(8, 12, 14), thumb_in=8)),
      arm_R=dict(target=(-.100, -.085, -.510), pole=(-.35, 1, 0), hand=dict(dir=(.0, -.22, -1), palm=(1, -.10, .0), curl=(24, 30, 34, 38), thumb=(10, 12, 14), thumb_in=8))))
_VIKTOR_LOOK = dict(
    skin=dict(tone='light', brightness=.84, stubble=.24, redness=.72, oiliness=.42, under_eye=.55, moles=.8, age_wrinkles=.66, seed=60, hair_color=(.16, .15, .14)),
    hair=dict(style='short_side', color='darkbrown', grey=.62, seed=9, density=1.6, hairline='boss', thin=.08, top=.044, back=.6, sweep=-1, side=.013, tex=.7, vol=.9, fade=0),
    brows=dict(color='black', grey=.30, thickness=1.6, density=1.5, length=1.2, seed=3), lashes=dict(length=.65), fuzz=1)

import hair as _H, ohren as _O
_O.einhaengen()                                                    # soft sideburns, no strands on the ears
import numpy as _np
_H.HAIRLINES['boss'] = [(a[0], .55*b+.45*_np.interp(a[0], [q[0] for q in _H.HAIRLINES['male']], [q[1] for q in _H.HAIRLINES['male']])) for a in _H.HAIRLINES['old'] for b in [a[1]]]      # moderately receding
CAST_EXTRA = dict(jonas=dict(build=_JONAS, look=_JONAS_LOOK, default='drinnen'), viktor=dict(build=_VIKTOR, look=_VIKTOR_LOOK, default='anzug'))

# ------------------------------------------------------------------ outfits in the format of cast.OUTFITS (built by cast.dress)
_JEANS = dict(fabric='denim', spec=dict(hem=.024, hem_r=.078, knee_r=.080, ease_t=.015, ease_w=.007, waist=.080, voxel=.0098), mat=dict(kind='denim', color=(.012, .022, .055), color2=(.09, .11, .16), wash=.18, stitch=(.012, .019), stitch_color=(.30, .16, .06), sheen=.12))
_SHOE_J = ('shoes01', (.060, .034, .020), dict(rough=.42)); _SHOE_V = ('shoes01', (.012, .009, .008), dict(rough=.24))
_COL_V = dict(on_neck=True, raise_=.014, stand=.030, fall=.040, spread=.014, lean=.10, thick=.0011, close=.0004, tuck=True)
JONAS_DRINNEN = dict(neck_dz=-.085, shoes=_SHOE_J, trousers=_JEANS,                                      # white-grey t-shirt, open blue-green overshirt
   top=dict(hide_sleeves=.82, fabric='fine', rib=.018, shrink=.10, grow=.03, over=dict(bend=.25), sim=dict(f_pose=24, f_end=54), spec=dict(length=.085, cuff=.0, ease_t=.018, ease_a=.010, neck=(.000, .52), voxel=.0095), collar=dict(height=.011, gap=.002, thick=.0018), mat=dict(kind='poplin', color=(.46, .46, .45), color2=(.52, .52, .51), tile=.013, depth=.00025, sheen=.2, seams=False)),
   coat=dict(back_y=.06, keep_x=.159, lapel=dict(lapel=.050, gorge=.030, tip=.040, fall=.050, stand=.022, thick=.0014, slope=.42), front=(.060, .010, .088), break_=.30, free_sleeve=True, arm_infl=.007, arm_pin=.22, sleeve_pin=(.30, .60), limit=(.0011, .0030, 25), over=dict(friction=4., bend=5., mass=.32), spec=dict(hem=.820, flare=.010, extra=.018, ease_t=.030, ease_a=.018, cuff=-.004, neck=(.014, .50), voxel=.0098), sim=dict(f_pose=30, f_end=62),
     mat=dict(kind='twill', color=(.050, .085, .098), color2=(.030, .050, .060), stitch=(.003, .009), sheen=.22), pockets=((.115, .315, .125, .145, 2),), buttons=(.066, .30, .095, 4, .0062), horn=(.09, .07, .05)))
JONAS_STRASSE = dict(shoes=_SHOE_J, trousers=_JEANS,                                      # olive field jacket over a grey jumper
   top=dict(fabric='fine', rib=.045, cuff_pin=.5, shrink=.16, grow=.045, over=dict(bend=.5), sim=dict(f_pose=24, f_end=58), spec=dict(length=.090, cuff=.022, ease_t=.024, ease_a=.012, neck=(.004, .54), voxel=.0095), collar=dict(height=.022, gap=.007), mat=dict(kind='knit', color=(.235, .235, .240), color2=(.33, .33, .33), tile=.028, depth=.0010, melange=.55, sheen=.35)),
   coat=dict(lapel=dict(lapel=.062, gorge=.036, tip=.046, fall=.068, stand=.032, thick=.0026, slope=.35), front=(.030, .012, .084), break_=.24, free_sleeve=True, arm_infl=.006, limit=(.0010, .0028, 40), over=dict(friction=4., bend=7.), spec=dict(hem=.765, flare=.014, extra=.018, ease_t=.031, ease_a=.017, cuff=.002, neck=(.026, .50), voxel=.0102), sim=dict(f_pose=34, f_end=66, quality=7),
     mat=dict(kind='twill', color=(.078, .080, .046), color2=(.045, .046, .028), tile=.034, stitch=(.004, .011), sheen=.18), pockets=((.150, -.02, .160, .175, 3), (-.150, -.02, .160, .175, -3), (.120, .335, .125, .130, 2), (-.120, .335, .125, .130, -2)), buttons=(-.045, .24, .10, 4, .0095), horn=(.05, .045, .035)))
VIKTOR_DRINNEN = dict(shoes=('shoes01', (.050, .026, .014), dict(rough=.34)),            # bottle-green jumper over a white shirt collar, brown-grey trousers
   trousers=dict(fabric='twill', spec=dict(hem=.030, hem_r=.080, knee_r=.082, ease_t=.017, ease_w=.009, waist=.08, voxel=.0104), mat=dict(kind='twill', color=(.120, .100, .080), color2=(.075, .064, .052), stitch=(.03,), sheen=.2)),
   top=dict(fabric='fine', rib=.055, cuff_pin=.5, shrink=.16, grow=.045, over=dict(bend=.6), sim=dict(f_pose=24, f_end=58), spec=dict(length=.075, cuff=.022, ease_t=.020, ease_a=.012, neck=(.004, .55), voxel=.0102), collar=dict(height=.022, gap=.0165), mat=dict(kind='knit', color=(.030, .058, .046), color2=(.05, .085, .07), tile=.029, depth=.0011, melange=.4, sheen=.35)),
   shirt=dict(spec=dict(_COL_V, luft=.0075), mat=dict(kind='poplin', color=(.74, .75, .77), color2=(.82, .83, .85), stitch=(.005,), sheen=.05, seams=False)))

# ------------------------------------------------------------------ shirt / tie / suit (own builders on top of wardrobe.py)
def _move(h, W, g, q):
    """new posed surface for a finished garment (keeps the rig-driven rest mesh in step)"""
    g.posed = q; W._set(g.ob.data, W.undeform(h, g.W, q)); g._rebvh(); g.__dict__.pop('_kdp', None)
def begin(h, O):
    """shoes + trousers -> (W, B, G, body0, hz); same recipe as cast.dress"""
    import wardrobe as W, cast; B = W.Body(h); hz = B.J['upperleg01.L'][2]; G = {}; sho = cast._shoes(h, W, *O['shoes'][:2], **O['shoes'][2]); t = O['trousers']; ztop = hz+t['spec'].get('waist', .075)
    G['trousers'] = g = W.make_garment(h, B, 'trousers', lambda **k: W.trouser_shell(h, B, 'trousers', h.col, **k), t['spec'], lambda: W.collider(h, B, extra=[sho]), t['fabric'], pin=lambda co, hd: W._ss(ztop-.06, ztop-.03, co[:, 2]), self_col=False, margin=.003, inner=[], fabric_over=t.get('over'))
    W._attr(g.ob.data, 'fade', _np.zeros(len(g.rest0))); W.finish_cloth(h, g.ob, .0014, .022); W.set_mat(g.ob, W.fabric_mat(h.name+'_trousers', **t['mat'])); return W, B, G, W._body_bvh(h, B)[0], hz
def shirt(h, W, B, G, body0, hz, t):
    """woven shirt tucked into the trousers: body + sleeves (simulated), button band, collar, buttons"""
    N0 = B.J['neck01']; zh = hz-t['spec']['length']; el = abs(B.J['lowerarm01.L'][0]); sleeve = lambda co: _np.abs(co[:, 0]) > el
    G['top'] = g = W.make_garment(h, B, 'top', lambda **k: W.top_shell(h, B, 'top', h.col, **k), t['spec'], lambda: W.collider(h, B, inflate=.004*(B.leg > .3)), 'fine',
        pin=lambda co, hd: _np.maximum(W._ss(.035, .008, hd)*(co[:, 2] > N0[2]-.09)*(_np.abs(co[:, 0]) < .14), .9*W._ss(zh+.030, zh+.008, co[:, 2])*~sleeve(co)+.5*W._ss(.05, .012, hd)*sleeve(co)), tag=['cp', .5], shrink=lambda co, hd: W._ss(.062, .048, hd)*sleeve(co), shrink_max=.14, grow=t.get('grow', .03), self_col=False, inner=[body0], margin=.0035,
        limit=(.0013, .0036, 10), spread=20, fabric_over=dict(dict(bend=.35, tension=30, shear=9), **t.get('over', {})), **t.get('sim', dict(f_pose=24, f_end=56)))
    # tuck: everything below the waistband goes inside the trousers
    zt = W._co(G['trousers'].ob.data); tr = G['trousers']; ztop = tr.rest0[:, 2].max(); q = g.posed.copy(); d = _np.zeros_like(q); r = g.rest0; low = (r[:, 2] < ztop+.02) & ~sleeve(r)
    for i in _np.nonzero(low)[0]:
        f = tr.bvh.find_nearest(q[i].tolist(), .10)
        if f[0] is None: continue
        e = float((_np.array(f[0])-q[i]) @ _np.array(f[1]))                                  # >0: already inside
        if e < .004: d[i] = -_np.array(f[1])*(.004-e)*W._ss(ztop+.02, ztop-.004, r[i, 2])
    s_ = W.laplace(d, g.E, 6, .5); k = W._ss(ztop+.05, ztop+.0, r[:, 2])[:, None]; _move(h, W, g, q+_np.where(low[:, None], _np.where(_np.linalg.norm(d, axis=1)[:, None] > _np.linalg.norm(s_, axis=1)[:, None], d, s_), s_*k))
    W.mask_part(g.ob, low & (r[:, 2] < ztop-.016)); m = W.fabric_mat(h.name+'_shirt', **t['mat']); W.finish_cloth(h, g.ob, .0009, .010, hem_factor=1.6); W.set_mat(g.ob, m); c = dict(t['collar']); W.set_mat(W.shirt_collar(h, g, B, body0, **c), m)
    if t.get('band', True): W.set_mat(band(h, W, g, B, x=t.get('band_x', .016), width=.032, z0=zh+.02), m)
    n = t.get('nbuttons', 6)
    if n:
        ys = [N0[2]-t.get('button0', .115)-i*.088 for i in range(n)]; W.set_mat(W.buttons(h, g, 'buttons', [(0., -.2, z) for z in ys if z > zh+.05], r=.0056, off=.0036), W.horn_mat(h.name+'_shirtbtn', t.get('button_col', (.62, .61, .58))))
    return g
def band(h, W, g, B, x=.016, width=.032, z0=.9, name='placket', n=110, m=9, thick=.0010):
    """flat button band of a shirt, both edges visible"""
    loop = W.neck_loop(g, B); r = g.rest0[loop]; f = r[:, 1] < B.J['neck01'][1]; j = _np.argmin(_np.abs(r[f][:, 0])); zt = r[f][j, 2]+.002; V = []; uv = []; hd = []
    for i in range(n):
        z = z0+(zt-z0)*i/(n-1); p, X, up, nr = g.at((0, -.2, z))
        for k in range(m): u = k/(m-1); q, _ = W._snap(g.trunk, p+X*(x-u*width), .0014); V.append(q); uv.append((-u*width+17, z)); hd.append(min(u, 1-u)*width)
    P = _np.array(V).reshape(n, m, 3); P[1:-1] = P[1:-1]*.5+.25*(P[2:]+P[:-2]); return W._attach(h, g, name, P.reshape(-1, 3), W._grid_faces(n, m), uv, attrs=dict(hem_d=hd, seam_d=_np.array(hd)*0+9), sub=1, solid=thick)
def belt(h, W, B, G, color=(.012, .009, .008), width=.034, n=160, m=7):
    """leather belt with a plain frame buckle on the waistband"""
    tr = G['trousers']; L = W.boundary_loops(tr.ob); L = max(L, key=lambda l: tr.rest0[l][:, 2].mean() if len(l) > 20 else -9); P, t = W._resample(W._smooth1(tr.posed[L], 12, True), n, True); c = P.mean(0); up = _np.linalg.svd(P-c)[2][2]; up = up*_np.sign(up[2]); V = []; uv = []; hd = []
    for i, p in enumerate(P):
        o = p-c; o -= up*(o @ up); o /= _np.linalg.norm(o)
        for j in range(m): u = j/(m-1); q, nr = W._snap(tr.bvh, p-up*(width*(1-u)-.003), .0045); q = q*.6+(p-up*(width*(1-u)-.003)+o*.0050)*.4; V.append(q); uv.append((t[i], u*width)); hd.append(min(u, 1-u)*width)
    V = _np.array(V).reshape(n, m, 3)
    for _ in range(4): V = V*.5+.25*(_np.roll(V, 1, 0)+_np.roll(V, -1, 0))
    ob = W._attach(h, tr, 'belt', V.reshape(-1, 3), W._grid_faces(n, m, closed=True), uv, attrs=dict(hem_d=hd, seam_d=_np.array(hd)*0+9), sub=1, solid=.0028, wrap=float(t[-1]+t[1])); W.set_mat(ob, W.leather_mat(h.name+'_belt', color, stitch=.0035, rough=.38, grain=1300))
    fr = _np.array(h.rig.pose.bones['root'].matrix.to_3x3() @ h.rig.data.bones['root'].matrix_local.to_3x3().inverted()) @ [0, -1., 0]; i = int(_np.argmax((V[:, m//2]-c) @ fr)); p = V[i, m//2]; X = V[(i+3) % n, m//2]-V[(i-3) % n, m//2]; X /= _np.linalg.norm(X); N = _np.cross(X, up); N *= _np.sign(N @ (p-c)); hw, hh, r = .021, .0215, .0022; ring = []
    for a in range(48):                                                                    # rounded frame: superellipse path, round wire
        th = 2*_np.pi*a/48; cs, sn = _np.cos(th), _np.sin(th); q = p+N*.0052+X*hw*_np.sign(cs)*abs(cs)**.42+up*hh*_np.sign(sn)*abs(sn)**.42; rd = X*cs+up*sn; ring += [q+rd*r*1.5*_np.cos(b)+N*r*_np.sin(b) for b in _np.linspace(0, 2*_np.pi, 9)[:-1]]
    F = [(a*8+b, ((a+1) % 48)*8+b, ((a+1) % 48)*8+(b+1) % 8, a*8+(b+1) % 8) for a in range(48) for b in range(8)]; bk = W._attach(h, tr, 'buckle', _np.array(ring), F, sub=1, rigid=True); W.set_mat(bk, W.metal_mat(h.name+'_buckle', color=(.55, .54, .52), rough=.30)); return ob
def tie(h, W, B, g, mat, z_end, top=-.030, knot=.040, width=.082, n=96, m=11):
    """tie with a small half-windsor knot lying on the shirt front"""
    loop = W.neck_loop(g, B); r = g.rest0[loop]; f = r[:, 1] < B.J['neck01'][1]; j = _np.argmin(_np.abs(r[f][:, 0])); rise = .051; zt = r[f][j, 2]+rise; C = []; Nn = []; Xs = []; ups = []
    for i in range(n): p, X, up, nr = g.at((0, -.2, min(zt-rise, zt+(z_end-zt)*i/(n-1)))); C.append(p+up*max(0, (z_end-zt)*i/(n-1)+rise)); Nn.append(nr); Xs.append(X); ups.append(up)
    C = W._smooth1(C, 60); Nn = W._smooth1(Nn, 60); Xs = W._smooth1(Xs, 60); s = _np.concatenate([[0], _np.cumsum(_np.linalg.norm(_np.diff(C, axis=0), axis=1))]); T = s[-1]; V = []; uv = []; hd = []; tip = .045
    for i in range(n):
        a = s[i]; k = W._ss(knot-.004, knot+.004, a); w = (.036-.011*a/knot)*(1-k)+k*(.030+(width-.030)*min(1, (a-knot)/(T*.80))**.9 if a > knot else .025); X = Xs[i]/_np.linalg.norm(Xs[i]); N = Nn[i]/_np.linalg.norm(Nn[i]); th = .0165*(1-k)+k*(.0050+.0035*_np.exp(-max(0, a-knot)/.02))
        for q in range(m):
            u = q/(m-1)*2-1; drop = 0
            if T-a < tip: w2 = width*max(.02, (T-a)/tip); w = min(w, w2)
            bow = (1-abs(u)**2.6)*(.0062*(1-k)+.0018*k)-.0022*_np.exp(-(u/.16)**2)*_np.exp(-((a-knot-.012)/.020)**2); V.append(C[i]+X*u*w/2+N*(th+bow-.004*abs(u)**3)); uv.append((u*w/2+3+k*.013, -a+(k*.31))); hd.append(.05)
    V = _np.array(V); V = _np.array([W._out(g.trunk, p, .003) for p in V]); ob = W._attach(h, g, 'tie', V, W._grid_faces(n, m), uv, attrs=dict(hem_d=hd, seam_d=_np.array(hd)*0+9), sub=1, solid=.0018); W.set_mat(ob, mat); return ob
def silk_mat(name, color, color2, tile=.018):
    """woven silk with small diagonal dots"""
    import wardrobe as W, bpy
    m = W.fabric_mat(name, 'twill', color, color2=tuple(x*.7 for x in color), tile=.012, depth=.00005, rough=.42, sheen=.25, seams=False, spec=.5); N = W._NT(m); l = N.p.inputs['Base Color'].links[0]; src = l.from_socket
    uv = N.n('UVMap', uv_map='UVMap').outputs[0]; mp = N.n('Mapping'); mp.inputs['Rotation'].default_value[2] = .785; mp.inputs['Scale'].default_value = (1/tile,)*3; N.l(uv, mp.inputs['Vector']); fr = N.n('VectorMath', operation='FRACTION'); N.l(mp.outputs[0], fr.inputs[0]); d = N.n('VectorMath', operation='DISTANCE'); N.l(fr.outputs[0], d.inputs[0]); d.inputs[1].default_value = (.5, .5, 0)
    N.l(N.mix(N.math('SUBTRACT', 1., N.ss(.11, .16, d.outputs['Value'])), src, color2), N.p.inputs['Base Color']); return m
def jacket(h, W, B, G, body0, hz, t, inner):
    """single-breasted suit jacket, closed with one button at t['break_'] below the neck; the coat recipe of cast.dress with a held front"""
    N0 = B.J['neck01']; wa = B.arm['.L']+B.arm['.R']; torso = _np.clip(1-B.headw-B.hand, 0, 1); sp = dict(t['spec']); f0, f1, f2 = t['front']; zb = N0[2]-t['break_']; z1 = N0[2]-.03
    def front(z, sg): z = _np.asarray(z); return f0+f1*W._ss(zb-.03, hz-.12, z)+(f2-f0)*_np.clip((z-zb)/(z1-zb), 0, 1)**.9+.002*sg
    sk = (hz+.05, sp.pop('hem'), sp.pop('flare'), sp.pop('extra')); infl = .006*torso*(1-B.leg)+.010*(B.leg > .3)+t.get('arm_infl', .005)*_np.clip(wa, 0, 1); el = abs(B.J['lowerarm01.L'][0]); sleeve = lambda co: _np.abs(co[:, 0]) > el
    def wa_at(co): return _np.array([wa[[j for _, j, _ in B.kd.find_n(p, 3)]].mean() for p in co])
    def wfix(co, w):
        z = W._ss(hz+.02, hz-.10, co[:, 2])*(_np.abs(co[:, 0]) < .36)*(co[:, 2] < hz+.05); r = _np.zeros_like(w); r[:, B.ix['root']] = .75; r[:, B.ix['upperleg01.L']] = .25*W._ss(-.08, .08, co[:, 0]); r[:, B.ix['upperleg01.R']] = .25*(1-W._ss(-.08, .08, co[:, 0])); return w*(1-z[:, None])+r*z[:, None]
    def col():
        import bpy; tc = W.trunk_copy(h, G['top']); c = W.collider(h, B, inflate=infl, thick=.004, extra=[tc], friction=4.); bpy.data.objects.remove(tc); return c
    G['coat'] = g = W.make_garment(h, B, 'coat', lambda **k: W.top_shell(h, B, 'coat', h.col, skirt=sk, front=front, **k), sp, col, 'coat',
        pin=lambda co, hd: _np.maximum.reduce([W._ss(.05, .015, hd)*(co[:, 2] > N0[2]-.055)*(_np.abs(co[:, 0]) < .15)*(co[:, 1] > N0[1]-.035), .55*_np.exp(-((co[:, 2]-zb)/.022)**2)*(_np.abs(co[:, 0]) < .045)*(co[:, 1] < N0[1]), sleeve(co)*(.10+.50*W._ss(.07, .02, hd)), (wa_at(co) > .5)*.05]), pin_k=8.,
        inner=[G['top'].trunk, body0, G['trousers'].bvh], margin=.0055, fabric_over=dict(dict(bend=14., damp=10, friction=4.), **t.get('over', {})), smooth=3, limit=t.get('limit', (.0009, .0026, 50)), spread=60, wfix=wfix, tag=['suit3', sk, t['front'], t['break_'], t.get('arm_infl')], **t.get('sim', dict(f_pose=36, f_end=68, quality=8)))
    # shoulder pads and canvas: no pinched armhole seams, no steps on the upper sleeve
    r = g.rest0; ax = _np.abs(r[:, 0]); sd = W._get(g.ob.data, 'seam_d'); hd = W._get(g.ob.data, 'hem_d'); up = W._ss(N0[2]-.34, N0[2]-.24, r[:, 2])*W._ss(.10, .14, ax)*W._ss(.03, .07, hd); w = up*_np.maximum(W._ss(.07, .015, sd), .5*W._ss(.17, .22, ax)*W._ss(el+.06, el-.02, ax)); q = W.laplace(g.posed, g.E, 40, .5, w); _move(h, W, g, W.push_out(q, g.E, [body0], .009, 3, mask=w > .02))
    tp = G['top']; ta = tp.W[:, [B.ix[b+S] for S in ('.L', '.R') for b in ('upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist')]].sum(1); tr = tp.rest0; wd = _np.min([_np.linalg.norm(tr-B.J['wrist'+S], axis=1) for S in ('.L', '.R')], 0); back = (ta < .6) & (tr[:, 2] < N0[2]-.09) & (tr[:, 1] > .02)
    pad = (_np.abs(tr[:, 0]) > .105) & (tr[:, 2] > N0[2]-.24) & (wd > .07)            # under the shoulder pads: would poke out when an arm lifts
    W.mask_part(tp.ob, ((ta > .6) & (wd > .07)) | back | pad | (W.poking(tp.posed, tp.E, g, edge=.05, grow=1) & (wd > .05)))
    W.finish_cloth(h, g.ob, .0026, .028, hem_factor=1.3); mc = W.fabric_mat(h.name+'_coat', **t['mat']); W.set_mat(g.ob, mc); W.set_mat(W.tailored_collar(h, g, B, front, zb, N0[2], inner, **t['lapel']), mc)
    for i, q in enumerate(t.get('pockets', ())): W.set_mat(W.patch(h, g, f'pocket{i}', (q[0], -.16, hz+q[1]), q[2], q[3], tilt=q[4], thick=.0022, off=.003, flap=.0015), mc)
    W.set_mat(W.buttons(h, g, 'coatbuttons', [(-f0-.014, -.2, zb-.006), (-f0-.018, -.2, zb-.105)], r=.0100, off=.0045), W.horn_mat(h.name+'_horn', t.get('horn', (.015, .013, .012)))); return g
def finish(h, B, G, wrist=.055, neck_dz=-.045):
    import cast; h.garments = G; h.body_info = B; cast._hide_body(h, B, neck_dz=neck_dz, wrist=wrist)

JONAS_BUERO = dict(shoes=('shoes01', (.045, .022, .012), dict(rough=.32)),               # light blue shirt, collar open, navy chinos, brown belt
   trousers=dict(fabric='twill', spec=dict(hem=.030, hem_r=.076, knee_r=.080, ease_t=.015, ease_w=.007, waist=.080, voxel=.0098), mat=dict(kind='twill', color=(.026, .034, .060), color2=(.016, .020, .038), stitch=(.028,), sheen=.15)),
   shirt=dict(spec=dict(length=-.058, cuff=.022, ease_t=.024, ease_a=.013, neck=(.004, .60, -.55), voxel=.0092), grow=.035, collar=dict(on_neck=False, raise_=.0, stand=.026, fall=.048, spread=.050, lean=.34, hug=.75, thick=.0012), nbuttons=6, button0=.135,
     mat=dict(kind='poplin', color=(.27, .40, .62), color2=(.50, .60, .74), stitch=(.004,), sheen=.08, seams=False)))
VIKTOR_ANZUG = dict(shoes=_SHOE_V, trousers=dict(fabric='twill', spec=dict(hem=.026, hem_r=.080, knee_r=.082, ease_t=.017, ease_w=.009, waist=.08, voxel=.0104), mat=dict(kind='twill', color=(.030, .034, .046), color2=(.018, .020, .029), tile=.020, stitch=(), sheen=.25)),
   shirt=dict(spec=dict(length=-.058, cuff=.034, ease_t=.022, ease_a=.012, neck=(.004, .55), voxel=.0098), grow=.02, collar=dict(on_neck=False, raise_=.0, stand=.030, fall=.044, spread=.055, lean=.30, hug=.9, thick=.0013, close=.002), nbuttons=0,
     mat=dict(kind='poplin', color=(.60, .62, .66), color2=(.70, .71, .74), stitch=(.004,), sheen=.05, seams=False)),
   tie=dict(color=(.085, .010, .018), color2=(.30, .22, .15), tile=.0105),
   coat=dict(front=(.001, .010, .050), break_=.440, spec=dict(hem=.760, flare=.012, extra=.020, ease_t=.030, ease_a=.020, cuff=.014, neck=(.026, .50), voxel=.0104), lapel=dict(lapel=.088, gorge=.050, tip=.036, fall=.056, stand=.024, thick=.0024),
     mat=dict(kind='twill', color=(.030, .034, .046), color2=(.018, .020, .029), tile=.020, stitch=(), sheen=.25), pockets=((.155, -.005, .150, .050, 4), (-.155, -.005, .150, .050, -4), (.118, .345, .100, .024, 8))))
def jonas_buero(h, sit):
    O = JONAS_BUERO; W, B, G, body0, hz = begin(h, O); shirt(h, W, B, G, body0, hz, O['shirt']); belt(h, W, B, G, (.050, .024, .012)); finish(h, B, G)
def viktor_anzug(h, sit):
    O = VIKTOR_ANZUG; W, B, G, body0, hz = begin(h, O); g = shirt(h, W, B, G, body0, hz, O['shirt']); belt(h, W, B, G)
    tie(h, W, B, g, silk_mat(h.name+'_tie', **O['tie']), hz+.055); jacket(h, W, B, G, body0, hz, O['coat'], [body0, W.bvh_posed(h, h.parts['shirtcollar'])]); finish(h, B, G)

def _hide_at_hip(h):
    """sitting in an open jacket: jumper sides and trouser points that pierce the jacket skirt at the bent hip are masked"""
    import wardrobe as W; from mathutils import Vector
    G = h.garments; g = G['coat']; tp = G['top']; tr = tp.rest0; hz = h.body_info.J['upperleg01.L'][2]; hd = W._get(g.ob.data, 'hem_d')
    vg = tp.ob.vertex_groups['shown']; vg.remove([int(i) for i in _np.where((_np.abs(tr[:, 0]) > .13) & (tr[:, 1] > -.05) & (tr[:, 2] < hz+.19) & (tp.W[:, [i for b, i in h.body_info.ix.items() if b.startswith(('upperarm', 'lowerarm', 'wrist'))]].sum(1) < .3))[0]])
    kd = W._kd(g.posed); P = G['trousers'].posed; m = _np.zeros(len(P), bool)
    for i, p in enumerate(P):
        loc, n, _, d = g.trunk.find_nearest(Vector(p), .012)
        if loc is not None and (Vector(p)-loc).dot(n) > -.003 and hd[kd.find(loc)[1]] > .055: m[i] = True
    print('  hip mask', int(m.sum())); W.mask_part(G['trousers'].ob, m)
def _by_dict(O, longer=.0, **coat):
    """outfit dict -> builder; for sitting: `longer` = extra jumper length (the back rides up), slightly longer trouser legs, coat = changed coat keys"""
    def b(h, sit):
        import actors, copy; o = copy.deepcopy(O)
        if sit:
            o['top']['spec']['length'] += longer; o['trousers']['spec']['hem'] = .004
            for k, v in coat.items(): o['coat'][k] = dict(o['coat'].get(k, {}), **v) if isinstance(v, dict) else v
        actors.dress_with(h, o)
        if sit and 'coat' in o: _hide_at_hip(h)
    return b
OUTFITS_EXTRA = {('jonas', 'drinnen'): _by_dict(JONAS_DRINNEN, back_y=.02, sim=dict(quality=8)), ('jonas', 'strasse'): _by_dict(JONAS_STRASSE), ('jonas', 'buero'): jonas_buero, ('viktor', 'drinnen'): _by_dict(VIKTOR_DRINNEN, longer=.055), ('viktor', 'anzug'): viktor_anzug}
