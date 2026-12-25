import bpy, math, random, numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
from look import *
from head import mesh_ob, sub_mesh
class Skin:
    """Gewichte vom Koerper auf beliebige Netze uebertragen"""
    def __init__(s,body,rig):
        s.body=body; s.rig=rig; me=body.data; s.names=[g.name for g in body.vertex_groups]; bones={b.name for b in rig.data.bones}
        s.keep=[n in bones for n in s.names]; s.W=[{s.names[g.group]:g.weight for g in v.groups if s.keep[g.group]} for v in me.vertices]
        s.co=[v.co.copy() for v in me.vertices]; s.no=[v.normal.copy() for v in me.vertices]
        s.kd=KDTree(len(s.co)); [s.kd.insert(c,i) for i,c in enumerate(s.co)]; s.kd.balance()
        s.bvh=BVHTree.FromPolygons(s.co,[tuple(p.vertices) for p in me.polygons])
        s.dom=[max(w,key=w.get) if w else '' for w in s.W]
    def bind(s,ob,k=6,only=None,fixed=None):
        gs={}
        for v in ob.data.vertices:
            if fixed: acc=dict(fixed)
            else:
                acc={}
                for c,i,d in s.kd.find_n(v.co,k):
                    f=1/(d+0.004)
                    for n,w in s.W[i].items():
                        if only is None or any(n.startswith(o) for o in only): acc[n]=acc.get(n,0)+w*f
            if not acc and only: acc={only[0]:1.0}
            t=sum(acc.values()) or 1
            for n,w in acc.items():
                if w/t<0.01: continue
                if n not in gs: gs[n]=ob.vertex_groups.get(n) or ob.vertex_groups.new(name=n)
                gs[n].add([v.index],w/t,'REPLACE')
        s.arm(ob)
    def arm(s,ob):
        m=ob.modifiers.new('Rig','ARMATURE'); m.object=s.rig; ob.parent=s.rig
def smooth_mesh(me,it=4,f=0.5,lock=None):
    n=len(me.vertices); co=np.empty(n*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    e=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); deg=np.bincount(e.ravel(),minlength=n)[:,None].clip(1)
    for _ in range(it):
        a=np.zeros_like(co); np.add.at(a,e[:,0],co[e[:,1]]); np.add.at(a,e[:,1],co[e[:,0]]); q=co+(a/deg-co)*f
        if lock is not None: q[lock]=co[lock]
        co=q
    me.vertices.foreach_set('co',co.ravel()); me.update()
def shell(sk,name,cond,off,smooth=3,noise_amp=0.0,noise_sc=9.0,stretch=(1,1,0.35)):
    """Kleidungsstueck aus der Koerperflaeche: cond(i,co)->bool, off(co)->Abstand"""
    ids=[i for i,c in enumerate(sk.co) if cond(i,c)]
    ob=sub_mesh(sk.body,name,ids); me=ob.data
    smooth_mesh(me,smooth)
    no=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,no):
        d=off(v.co)
        if noise_amp: d+=noise_amp*noise.noise(Vector((v.co.x*noise_sc*stretch[0],v.co.y*noise_sc*stretch[1],v.co.z*noise_sc*stretch[2]*4)))
        v.co+=n*d
    for g in list(ob.vertex_groups):
        if g.name not in sk.rig.data.bones: ob.vertex_groups.remove(g)
    sk.arm(ob); sb=ob.modifiers.new('Glatt','SUBSURF'); sb.levels=sb.render_levels=1
    return ob
def ring_path(sk,center,axis,n=48,off=0.004,maxr=0.6,bvh=None):
    """Umlaufende Linie auf der Koerperoberflaeche in einer (schraegen) Ebene"""
    axis=Vector(axis).normalized(); u=axis.orthogonal().normalized(); v=axis.cross(u); c=Vector(center); P=[];N=[]
    for i in range(n):
        a=2*math.pi*i/n; d=u*math.cos(a)+v*math.sin(a); h=(bvh or sk.bvh).ray_cast(c+d*maxr,-d)
        p=h[0] if h[0] else c+d*0.1; P.append(p+d*off); N.append(d)
    # glaetten
    for _ in range(3): P=[(P[i-1]+P[i]*2+P[(i+1)%n])/4 for i in range(n)]
    return P,N,axis
def band(name,P,N,axis,width,th,closed=True,mat=None):
    V=[];F=[];n=len(P)
    for p,d in zip(P,N):
        a=axis
        V+=[p-a*width/2,p-a*width/2*0.92+d*th,p+a*width/2*0.92+d*th,p+a*width/2]
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for k in range(4):
            q=(k+1)%4; F.append((i*4+k,j*4+k,j*4+q,i*4+q))
    ob=mesh_ob(name,V,F); 
    if mat: ob.data.materials.append(mat)
    fix_normals(ob); return ob
def fix_normals(ob):
    import bmesh
    bm=bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(ob.data); bm.free()
def box(name,loc,rot,size,mat,bevel=0.15):
    import bmesh
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1.0); 
    for v in bm.verts: v.co=Vector((v.co.x*size[0],v.co.y*size[1],v.co.z*size[2]))
    if bevel: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(size)*bevel,segments=2,affect='EDGES')
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    M=Matrix.Translation(loc)@rot.to_4x4(); me.transform(M); me.materials.append(mat); me.shade_smooth(); return ob
def frame_from(n,up):
    n=Vector(n).normalized(); x=Vector(up).cross(n).normalized(); y=n.cross(x); return Matrix((x,y,n)).transposed()   # x quer, y hoch, z nach aussen
def join(obs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]; bpy.ops.object.join(); obs[0].name=name; return obs[0]
def torus(name,M,R,r,mat,sx=1.0,sy=1.0,seg=20,rs=8):
    V=[];F=[]
    for i in range(seg):
        a=2*math.pi*i/seg; c=Vector((math.cos(a)*R*sx,math.sin(a)*R*sy,0)); d=Vector((math.cos(a)/sx,math.sin(a)/sy,0)).normalized()
        for j in range(rs):
            b=2*math.pi*j/rs; V.append(M@(c+d*(r*math.cos(b))+Vector((0,0,r*math.sin(b)))))
    for i in range(seg):
        for j in range(rs): F.append((i*rs+j,((i+1)%seg)*rs+j,((i+1)%seg)*rs+(j+1)%rs,i*rs+(j+1)%rs))
    ob=mesh_ob(name,V,F); ob.data.materials.append(mat); return ob
def chain(name,P,mat,L=0.036,W=0.024,r=0.0052):
    """Kette entlang einer Punktfolge"""
    obs=[]; 
    d=[0]; 
    for a,b in zip(P,P[1:]): d.append(d[-1]+(b-a).length)
    def at(s):
        for i in range(len(P)-1):
            if d[i+1]>=s: f=(s-d[i])/max(1e-6,d[i+1]-d[i]); return P[i].lerp(P[i+1],f),(P[i+1]-P[i]).normalized()
        return P[-1],(P[-1]-P[-2]).normalized()
    s=0;k=0
    while s<d[-1]:
        p,t=at(s); u=t.orthogonal() if k==0 else up; up=(u-t*u.dot(t)).normalized(); s2=t.cross(up)
        q=up if k%2==0 else s2; w=t.cross(q)
        M=Matrix.Translation(p)@Matrix((t,q,w)).transposed().to_4x4()
        obs.append(torus('kg',M,W*0.5,r,mat,sx=L/W*0.98,sy=0.9,seg=14,rs=6)); s+=L*0.80; k+=1
    return join(obs,name)
def metal(name,base='#6d7480',shadow='#343a4c',deep='#151826',rust=0.35,spec=0.8,emit=None,es=0,scale=1.0):
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']
        a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':22.0*scale,'Detail':5.0,'Roughness':0.7}).outputs[0]
        mp=n.add('ShaderNodeMapping',i={'Vector':at,'Scale':(8*scale,8*scale,160*scale),'Rotation':(0.5,0.4,0.0)})
        b=n.add('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':1.0,'Detail':2.0}).outputs[0]
        c=n.mix(n.step(a,0.58-0.12*rust,0.62-0.12*rust,0,min(1,rust*2)),hexc(base),hexc('#7a4a33'))
        c=n.mix(n.step(b,0.63,0.66,0,0.55),c,hexc('#aab2be')); return n.mix(n.step(b,0.36,0.33,0,0.5),c,hexc('#30323e'))
    return toon(name,base,shadow,deep,spec=spec,rough=0.28,brush=0.14,brush_scale=26,rim=0.7,base_fn=fn,line_id=0.7,emit=emit,emit_strength=es)
def cloth_mat(name,base,shadow,deep,sc=1.0,rim=0.45,lid=0.6,amt=0.5,dirt='#3a3238'):
    def fn(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']
        a=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':10.0*sc,'Detail':6.0,'Roughness':0.65}).outputs[0]
        return n.mix(n.step(a,0.52,0.70,0,amt),hexc(base),hexc(dirt))
    return toon(name,base,shadow,deep,brush=0.16,brush_scale=18*sc,rim=rim,base_fn=fn,line_id=lid)
