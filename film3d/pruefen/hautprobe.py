"""Skin test pictures (face and hand under the same light). From film3d/:  [HAUT=1] python3 pruefen/hautprobe.py <out dir> [viktor:anzug ruth lena ..] [w=300]"""
import sys, os; A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); sys.path[:0] = ['fakten', '.', 'lib']
import kern as K, bpy; from mathutils import Vector
import shot, skin
for q in A[1:] or ['viktor', 'ruth', 'lena', 'karim', 'jonas', 'emil']:
    k, _, o = q.partition(':'); K.reset(); h = K.mensch(k, o or None); e = shot.eyes(h); K.studio('#cfd3d6', '#e6e2dc', s=1.2, mitte=tuple(e), key=.45, kante=.6, fuell=.6); K.gesichtslicht(tuple(e), .35); skin.look_at(h, e+Vector((0, -1.5, 0)))
    w = Vector(h.rig.matrix_world @ h.rig.pose.bones['wrist.L'].tail); r = bpy.context.scene
    for n, (z, d) in dict(kopf=(e-Vector((0, 0, .05)), .75), hand=(w-Vector((0, 0, .05)), .8)).items():
        K.kamera([(1, tuple(z+Vector((.12, -d, .03))), tuple(z))], 60, hand=0); K.einstellen(.3, 16); r.render.resolution_x = int(O.get('w', 330)); r.render.resolution_y = r.render.resolution_x*4//3; r.render.filepath = f'{A[0]}/{k}_{n}_{skin.HAUT}.png'; bpy.ops.render.render(write_still=True)
