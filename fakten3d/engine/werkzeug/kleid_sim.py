import os
"""Stoffsimulation mit Blender (bpy): Hülle in Ruhehaltung, Körper bewegt sich in die Stehhaltung, Stoff fällt."""
import numpy as np, bpy, time
from kleid_basis import *
def _objekt(name,P,F):
    me=bpy.data.meshes.new(name); me.from_pydata(P.tolist(),[],[list(map(int,f)) for f in F]); me.update(); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def koerper_folge(k,pose,zw=5,extra=None):
    """Kollisionskörper (Haut ohne Finger/Gesicht) von Ruhe nach pose in zw Schritten (Knochendrehung interpoliert)."""
    from scipy.spatial.transform import Rotation,Slerp
    q=quads('body'); F=tri(q); y=REST[:,1]; F=F[(y[F].min(1)<7.2)&(abs(REST[F][:,:,0]).max(1)<4.45)]; F,b=kompakt(F)
    A=k.pose['ruhe'];B=k.pose[pose]; P=[]
    # hierarchisch wäre genauer; für kleine Winkel genügt das Mischen der fertigen Matrizen: Drehung slerp, Gelenkpunkt linear
    ur=k.ur
    for i in range(zw+1):
        t=i/zw; t=t*t*(3-2*t); M=np.tile(np.eye(4),(NB,1,1))
        for j in range(NB):
            R=Slerp([0,1],Rotation.from_matrix([A[j,:3,:3],B[j,:3,:3]]))(t).as_matrix(); g=(A[j,:3,:3]@ur[j]+A[j,:3,3])*(1-t)+(B[j,:3,:3]@ur[j]+B[j,:3,3])*t; M[j,:3,:3]=R; M[j,:3,3]=g-R@ur[j]
        P.append(skin(k.P[b],SI[b],SW[b],M))
    return P,F
def simuliere(P,F,k,pose='stehen',bilder=(24,46),pin=None,stoff={},wachs=0.0,wachsgewicht=None,abstand=.003,ruheform=None,koerper=None,selbst=False,leise=True,naht=None):
    """P,F Hülle; pin: Gewicht 0..1 je Punkt (folgt dem Körper über mitgegebene Zielpunkte pin=(gewicht, folge[list of P])). wachs: Stoffzugabe (0.05 = 5 % mehr)."""
    t0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; n1,n2=bilder; ende=n1+n2; s.frame_start=1; s.frame_end=ende; s.render.fps=25; s.gravity=(0,-9.81,0)
    KF,KFa=koerper or koerper_folge(k,pose); ko=_objekt('koerper',KF[0],KFa); ko.shape_key_add(name='Basis'); z=len(KF)-1
    for i in range(1,z+1):
        sk=ko.shape_key_add(name=f'k{i}'); sk.data.foreach_set('co',KF[i].ravel())
        for (fr,v) in [((i-1)/z,0),(i/z,1),((i+1)/z,0)]:
            if fr<=1: sk.value=v; sk.keyframe_insert('value',frame=1+fr*(n1-1))
    for a in ([ko.data.shape_keys.animation_data.action] if z else []):
        for fc in (a.layers[0].strips[0].channelbags[0].fcurves if hasattr(a,'layers') and len(a.layers) else a.fcurves):
            for p in fc.keyframe_points: p.interpolation='LINEAR'
    m=ko.modifiers.new('c','COLLISION'); ko.collision.thickness_outer=abstand; ko.collision.thickness_inner=.012; ko.collision.cloth_friction=stoff.get('reibung',6); ko.collision.damping=.5
    c=_objekt('stoff',P,F)
    vg=c.vertex_groups.new(name='wachs'); w=np.ones(len(P)) if wachsgewicht is None else np.clip(wachsgewicht,0,1)
    for i,x in enumerate(w): vg.add([i],float(x),'REPLACE')
    if pin is not None:
        pg=c.vertex_groups.new(name='pin'); gew,fol=pin
        for i in np.flatnonzero(gew>0): pg.add([int(i)],float(gew[i]),'REPLACE')
        c.shape_key_add(name='Basis'); zz=len(fol)-1
        for i in range(1,zz+1):
            sk=c.shape_key_add(name=f'p{i}'); sk.data.foreach_set('co',fol[i].ravel())
            for (fr,v) in [((i-1)/zz,0),(i/zz,1),((i+1)/zz,0)]:
                if fr<=1: sk.value=v; sk.keyframe_insert('value',frame=1+fr*(n1-1))
        for fc in c.data.shape_keys.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for p in fc.keyframe_points: p.interpolation='LINEAR'
    if ruheform is not None:
        if not c.data.shape_keys: c.shape_key_add(name='Basis')
        rk=c.shape_key_add(name='ruheform'); rk.data.foreach_set('co',ruheform.ravel())
    m=c.modifiers.new('s','CLOTH'); q=m.settings; S={'masse':.25,'zug':25,'druck':25,'scher':8,'biege':.35,'daempf':8,'luft':1.2,'guete':7,**stoff}
    q.quality=S['guete']; q.mass=S['masse']*20/len(P)*(len(P)/20) if 0 else S['masse']; q.tension_stiffness=S['zug']; q.compression_stiffness=S['druck']; q.shear_stiffness=S['scher']; q.bending_stiffness=S['biege']; q.tension_damping=q.compression_damping=S['daempf']; q.shear_damping=S['daempf']; q.bending_damping=.5; q.air_damping=S['luft']; q.time_scale=S.get('zeit',1)
    q.vertex_group_shrink='wachs'; q.shrink_min=0; q.shrink_max=-wachs
    if pin is not None: q.vertex_group_mass='pin'; q.pin_stiffness=S.get('pinhaerte',1.)
    if ruheform is not None: q.rest_shape_key=c.data.shape_keys.key_blocks['ruheform']
    m.collision_settings.distance_min=abstand; m.collision_settings.collision_quality=S.get('kguete',3); m.collision_settings.use_self_collision=selbst; m.collision_settings.self_distance_min=.003; m.point_cache.frame_start=1; m.point_cache.frame_end=ende
    for f in range(1,ende+1): s.frame_set(f)
    e=c.evaluated_get(bpy.context.evaluated_depsgraph_get()); X=np.empty(len(P)*3); e.data.vertices.foreach_get('co',X); X=X.reshape(-1,3)
    if not np.isfinite(X).all(): raise RuntimeError('Simulation explodiert')
    if not leise: print('  Simulation',len(P),'Punkte',round(time.time()-t0,1),'s')
    return X,KF[-1],KFa
import tempfile
TMPB=os.path.join(os.environ.get('KLEID_ARBEIT','/tmp/claude-0/s/456509403387/scratchpad/kleid'),f'vorschau_{os.getpid()}.png')
def vorschau(datei,netze,ansichten=((0,0),(35,0),(180,0)),mitte=(0,1.0,0),hoehe=1.9,px=(420,800),proben=1):
    """Schnelle Kontrollbilder (Workbench). netze: [(P,F,farbe)]"""
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    from PIL import Image
    for i,(P,F,c) in enumerate(netze):
        o=_objekt(f'n{i}',np.asarray(P),F); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); o.color=(*c,1); m=bpy.data.materials.new('m'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8; o.data.materials.append(m)
    from math import sin,cos,radians
    cd=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cd); s.collection.objects.link(co); s.camera=co; cd.type='ORTHO'; cd.ortho_scale=hoehe
    s.render.engine='CYCLES'; s.cycles.samples=proben*8; s.cycles.use_denoising=False; s.cycles.max_bounces=2; s.cycles.device='CPU'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.65,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value=.45
    ld=bpy.data.lights.new('l','SUN'); ld.energy=3.2; ld.angle=.12; lo=bpy.data.objects.new('l',ld); s.collection.objects.link(lo)
    s.render.resolution_x,s.render.resolution_y=px; s.view_settings.view_transform='Standard'; B=[]
    import mathutils
    for (a,h) in ansichten:
        r=radians(a); d=mathutils.Vector((sin(r)*cos(radians(h)),sin(radians(h)),cos(r)*cos(radians(h)))); def_=mathutils.Vector(mitte)
        def richt(o,d):
            zz=d.normalized(); xx=mathutils.Vector((0,1,0)).cross(zz).normalized(); yy=zz.cross(xx); M=mathutils.Matrix((xx,yy,zz)).transposed().to_4x4(); o.matrix_world=M
        richt(co,d); co.location=def_+d*5; richt(lo,mathutils.Vector((sin(r+.9),.9,cos(r+.9))))
        s.render.filepath=TMPB; s.render.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True); B.append(Image.open(TMPB).convert('RGB').copy())
    W=Image.new('RGB',(sum(b.width for b in B),B[0].height)); x=0
    for b in B: W.paste(b,(x,0)); x+=b.width
    W.save(datei,quality=90)
