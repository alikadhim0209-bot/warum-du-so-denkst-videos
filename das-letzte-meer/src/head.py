import bpy, math, random, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from look import *
def mesh_ob(name,verts,faces,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts],[],faces); me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob)
    if smooth:
        me.shade_smooth()
    return ob
def sub_mesh(src,name,vidx):
    """Teilnetz mit Gewichten herausloesen"""
    me=src.data; vs=sorted(vidx); mp={v:i for i,v in enumerate(vs)}; S=set(vs)
    fs=[[mp[v] for v in p.vertices] for p in me.polygons if all(v in S for v in p.vertices)]
    ob=mesh_ob(name,[me.vertices[v].co.copy() for v in vs],fs)
    names={g.index:g.name for g in src.vertex_groups}; gs={}
    for v in vs:
        for g in me.vertices[v].groups:
            nm=names[g.group]
            if nm not in gs: gs[nm]=ob.vertex_groups.get(nm) or ob.vertex_groups.new(name=nm)
            gs[nm].add([mp[v]],g.weight,'REPLACE')
    return ob
def skin_mat():
    def base(n):
        at=n.add('ShaderNodeAttribute',attribute_name='rest'); xyz=n.add('ShaderNodeSeparateXYZ',i={0:at.outputs['Vector']})
        x,y,z=xyz.outputs
        nz=n.add('ShaderNodeTexNoise',i={'Vector':at.outputs['Vector'],'Scale':90.0,'Detail':2.0}).outputs[0]
        ax=n.math('ABSOLUTE',x)
        front=n.step(y,-0.075,-0.105)
        c=hexc('#e2ab84')
        def blob(cx,cz,rx,rz,abs_=True):
            dx=n.math('DIVIDE',n.math('SUBTRACT',ax if abs_ else x,cx),rx); dz=n.math('DIVIDE',n.math('SUBTRACT',z,cz),rz)
            d=n.math('ADD',n.math('MULTIPLY',dx,dx),n.math('MULTIPLY',dz,dz)); return n.math('MULTIPLY',n.step(d,1.0,0.15),front)
        col=n.mix(n.math('MULTIPLY',blob(0.033,1.796,0.030,0.017),0.55),c,hexc('#b0705c'))     # Augenhoehle
        col=n.mix(n.math('MULTIPLY',blob(0.0,1.7135,0.030,0.0085),0.35),col,hexc('#b06a58'))  # Lippen
        col=n.mix(n.math('MULTIPLY',blob(0.045,1.752,0.030,0.020),0.18),col,hexc('#d07a5a'))
        # Narbe: Strecke in x/z
        def seg(ax_,az_,bx,bz,w):
            L2=(bx-ax_)**2+(bz-az_)**2
            px=n.math('SUBTRACT',x,ax_); pz=n.math('SUBTRACT',z,az_)
            t=n.math('DIVIDE',n.math('ADD',n.math('MULTIPLY',px,bx-ax_),n.math('MULTIPLY',pz,bz-az_)),L2,True)
            ex=n.math('SUBTRACT',px,n.math('MULTIPLY',t,bx-ax_)); ez=n.math('SUBTRACT',pz,n.math('MULTIPLY',t,bz-az_))
            d=n.math('SQRT',n.math('ADD',n.math('MULTIPLY',ex,ex),n.math('MULTIPLY',ez,ez)))
            wd=n.math('MULTIPLY',n.math('ADD',n.math('MULTIPLY',n.math('MULTIPLY',t,n.math('SUBTRACT',1.0,t)),4.0),0.15),w)
            wd=n.math('MULTIPLY',wd,n.math('ADD',n.math('MULTIPLY',nz,0.8),0.6))
            return n.math('MULTIPLY',n.math('LESS_THAN',d,wd),front)
        sc=seg(0.0385,1.842,0.0515,1.742,0.0021)
        sc=n.math('MAXIMUM',sc,seg(-0.060,1.752,-0.030,1.744,0.0012))
        col=n.mix(sc,col,hexc('#8c3b38'))
        return col
    return toon('Haut','#e2ab84','#9c5a50','#4a2738',t1=0.34,t2=0.05,soft=0.022,brush=0.07,brush_scale=30,rim=0.45,base_fn=base,line_id=0.15)
def eye_mat(R):
    m=mat_new('Auge'); n=NT(m.node_tree)
    tc=n.add('ShaderNodeTexCoord'); xyz=n.add('ShaderNodeSeparateXYZ',i={0:tc.outputs['Object']}); x,y,z=xyz.outputs
    X=n.math('DIVIDE',x,R); Z=n.math('DIVIDE',z,R)
    def rad(cx,cz,sx,sz):
        a=n.math('DIVIDE',n.math('SUBTRACT',X,cx),sx); b=n.math('DIVIDE',n.math('SUBTRACT',Z,cz),sz)
        return n.math('SQRT',n.math('ADD',n.math('MULTIPLY',a,a),n.math('MULTIPLY',b,b)))
    r=rad(0,0,0.56,0.62)
    white=n.mix(n.step(Z,-0.05,0.40),hexc('#e9e4e2'),hexc('#8d8597'))
    grad=n.add('ShaderNodeValToRGB'); e=grad.color_ramp.elements
    e[0].position=0.0; e[0].color=hexc('#8ffff0'); e[1].position=1.0; e[1].color=hexc('#04313c')
    k=e.new(0.45); k.color=hexc('#1fb7b4')
    n.l.new(n.math('ADD',n.math('MULTIPLY',Z,0.95),0.42),grad.inputs[0])
    iris=grad.outputs[0]
    # Strahlen in der Iris
    ang=n.math('ARCTAN2',Z,X); ray=n.math('SINE',n.math('MULTIPLY',ang,23.0))
    iris=n.mix(n.math('MULTIPLY',n.step(ray,0.2,0.9),n.step(r,0.35,0.75,0,0.35)),iris,hexc('#04313c'))
    iris=n.mix(n.step(r,0.78,0.86),iris,hexc('#031a22'))
    iris=n.mix(n.step(rad(0,0.02,0.20,0.27),1.05,0.92),iris,hexc('#01080c'))
    c=n.mix(n.step(r,1.02,0.96),white,iris)
    c=n.mix(n.step(rad(-0.20,0.22,0.11,0.13),1.05,0.9),c,(1,1,1,1))
    c=n.mix(n.step(rad(0.20,-0.27,0.06,0.07),1.05,0.9,0,0.8),c,(0.8,1,1,1))
    glow=n.add('ShaderNodeValue'); glow.name='Glut'; glow.outputs[0].default_value=0.0
    g=n.math('MULTIPLY',n.math('MULTIPLY',n.step(r,1.0,0.8),glow.outputs[0]),1.0)
    dif=n.add('ShaderNodeBsdfDiffuse',i={'Color':(1,1,1,1)}); s2r=n.add('ShaderNodeShaderToRGB',i={0:dif.outputs[0]})
    bw=n.add('ShaderNodeRGBToBW',i={0:s2r.outputs[0]}).outputs[0]
    dim=n.step(bw,0.0,0.30,0.55,1.0)
    em=n.add('ShaderNodeEmission',i={'Color':c}); n.l.new(n.math('ADD',dim,n.math('MULTIPLY',g,5.0)),em.inputs[1])
    n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]})
    aov=n.add('ShaderNodeOutputAOV'); aov.aov_name='ID'; aov.inputs[1].default_value=0.9
    return m
def flat(name,col,lid=0.9):
    m=mat_new(name); n=NT(m.node_tree); em=n.add('ShaderNodeEmission',i={'Color':hexc(col)}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]})
    aov=n.add('ShaderNodeOutputAOV'); aov.aov_name='ID'; aov.inputs[1].default_value=lid; return m
class Head:
    def __init__(s,bvh,C): s.b=bvh; s.C=Vector(C)
    def at(s,az,el):
        """Punkt auf dem Schaedel. az 0=vorn, 90=links(+x), 180=hinten; el 90=oben"""
        a,e=math.radians(az),math.radians(el); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
        h=s.b.ray_cast(s.C+d*0.5,-d); return h[0],h[1]
def strand(p,d0,bend,L,Wd,side,seg=9,thick=0.45,tw=0.0):
    """spitz zulaufende, flache Straehne"""
    V=[];F=[];T=[]; k=6
    pts=[p+L*(d0*t+bend*t*t) for t in [i/seg for i in range(seg+1)]]
    for i in range(seg+1):
        t=i/seg; tan=(pts[min(i+1,seg)]-pts[max(i-1,0)]).normalized()
        w=side-tan*side.dot(tan); w.normalize(); nn=tan.cross(w)
        if tw: q=Matrix.Rotation(tw*t,3,tan); w=q@w; nn=q@nn
        prof=(0.62+0.38*math.sin(min(1,t/0.35)*math.pi/2))*(1-t**2.0)
        wd=Wd*prof
        for j in range(k):
            a=2*math.pi*j/k; ca,sa=math.cos(a),math.sin(a)
            V.append(pts[i]+w*(wd*0.5*ca)+nn*(wd*0.5*thick*sa*(1.0 if sa>0 else 0.6))); T.append(t)
    for i in range(seg):
        for j in range(k):
            a=i*k+j;b=i*k+(j+1)%k; F.append((a,b,b+k,a+k))
    F.append(tuple(range(k-1,-1,-1))); return V,F,T
def build_hair(H,seed=4):
    rnd=random.Random(seed); S=[]
    def add(az,el,dir_,bend,L,Wd,jit=0.12,th=0.45,lift=0.0):
        p,n=H.at(az,el)
        j=lambda s=jit: Vector((rnd.uniform(-s,s),rnd.uniform(-s,s),rnd.uniform(-s,s)))
        d=(Vector(dir_)+j()).normalized(); b=Vector(bend)+j(jit*0.6)
        side=d.cross(n); side=side.normalized() if side.length>0.05 else Vector((1,0,0))
        S.append((p-n*0.006+n*lift,d,b,L*rnd.uniform(0.9,1.12),Wd*rnd.uniform(0.9,1.1),side,th,rnd.uniform(-0.35,0.35)))
    sn=lambda a: math.sin(math.radians(a)); cs=lambda a: math.cos(math.radians(a))
    # Hinterkopf: Lagen fallen nach unten, Spitzen stehen leicht ab
    for az in range(112,249,15): add(az,-24,(sn(az)*0.35,-cs(az)*0.55,-0.75),(0,0.16,0.02),0.095,0.036)
    for az in range(106,257,15): add(az,-8,(sn(az)*0.50,-cs(az)*0.65,-0.55),(sn(az)*0.06,0.12,-0.12),0.110,0.040)
    for az in range(100,261,15): add(az,8,(sn(az)*0.62,-cs(az)*0.75,-0.25),(0,0.08,-0.30),0.118,0.043)
    for az in range(95,266,16): add(az,24,(sn(az)*0.65,-cs(az)*0.75+0.1,0.10),(sn(az)*0.03,0.12,-0.45),0.125,0.045)
    for az in range(88,274,18): add(az,40,(sn(az)*0.65,0.55-cs(az)*0.35,0.35),(0,0.16,-0.45),0.125,0.046)
    # Oberkopf: nach hinten und zur Seite geweht
    for az in range(-80,281,24): add(az,56,(sn(az)*0.62+0.10,0.55-cs(az)*0.15,0.52),(sn(az)*0.10,0.20,-0.42),0.125,0.046)
    for az in range(-90,271,40): add(az,70,(sn(az)*0.50+0.10,0.62,0.55),(sn(az)*0.12,0.18,-0.35),0.120,0.046)
    for az in range(20,380,72): add(az,83,(sn(az)*0.38+0.08,0.70,0.55),(0,0.18,-0.32),0.115,0.045)
    # Scheitelansatz vorn: kurze Straehnen, die sich aufstellen und nach hinten legen
    for az in (-66,-50,-35,-20,-5,10,25,40,55,68): add(az,(44,52,47)[len(S)%3],(sn(az)*0.72+0.05,0.12,0.80),(sn(az)*0.26+0.05,0.36,-0.30),0.122,0.042,0.12)
    # Seiten vor und ueber dem Ohr
    for q in (1,-1):
        add(q*82,30,(q*0.70,0.30,-0.10),(0,0.14,-0.55),0.112,0.040)
        add(q*70,34,(q*0.72,0.05,0.10),(q*0.02,0.10,-0.72),0.118,0.040)
        add(q*58,36,(q*0.70,-0.15,0.15),(q*0.06,0.08,-0.80),0.118,0.038)
        add(q*76,20,(q*0.50,0.05,-0.60),(q*0.02,0.03,-0.25),0.090,0.032,0.05)
        add(q*64,22,(q*0.42,-0.15,-0.55),(q*0.03,0.02,-0.35),0.095,0.028,0.05)
        add(q*92,18,(q*0.60,0.40,-0.35),(0,0.12,-0.30),0.105,0.040)
    # Pony: ungleich, eine lange Straehne faellt neben die Nase
    for az,el,dx,L,Wd,fz in ((-50,33,-0.34,0.118,0.030,-0.62),(-39,36,-0.24,0.104,0.028,-0.60),(-28,39,-0.05,0.112,0.031,-0.66),(-17,41,0.14,0.098,0.028,-0.62),(-7,42,0.20,0.138,0.029,-0.74),(3,42,-0.10,0.092,0.026,-0.58),(12,42,0.26,0.104,0.030,-0.62),(23,40,0.32,0.112,0.030,-0.62),(34,37,0.40,0.106,0.029,-0.58),(46,34,0.46,0.122,0.030,-0.60)):
        up=(0,11,3,15)[len(S)%4]; add(az*0.92,el+up,(dx,-0.74,0.22+up*0.012),(dx*0.35,0.40,fz-0.22-up*0.010),L+up*0.0030,Wd+up*0.0005,0.05,0.42,0.004)
    V=[];F=[];A=[];
    for i,(p,d,b,L,Wd,side,th,tw) in enumerate(S):
        v,f,t=strand(p,d,b,L,Wd,side,thick=th,tw=tw); o=len(V); V+=v; F+=[tuple(x+o for x in q) for q in f]
        ph=rnd.uniform(0,6.28); A+=[(tt,ph,L,d) for tt in t]
    return V,F,A
def wave_keys(ob,A,amp=0.030):
    """zwei Shape Keys (sin/cos) ergeben zusammen eine laufende Windbewegung"""
    me=ob.data; ob.shape_key_add(name='Basis'); n=len(me.vertices); base=np.array([v.co for v in me.vertices])
    for nm,fn in (('wSin',math.cos),('wCos',math.sin)):
        k=ob.shape_key_add(name=nm); k.slider_min=-2; k.slider_max=2; off=np.zeros((n,3))
        for i,(t,ph,L,d) in enumerate(A):
            u=t**1.8*L/0.14*amp; off[i]=(0.8*u*fn(ph),0.45*u*fn(ph+1.0),0.35*u*fn(ph+2.1))
        k.data.foreach_set('co',(base+off).ravel())
    k=ob.shape_key_add(name='wZug'); k.slider_min=-3; k.slider_max=3; off=np.zeros((n,3))
    for i,(t,ph,L,d) in enumerate(A): off[i]=(t**1.6*L*0.55,0,t**1.6*L*0.05)   # Windzug nach +x
    k.data.foreach_set('co',(base+off).ravel())
def brow(H,s,mat):
    pts=[]; N=12
    for i in range(N+1):
        t=i/N; x=0.0125+0.0445*t; z=1.8060+0.0150*math.sin(min(1,t*1.25)*math.pi/2)-0.006*max(0,t-0.75)*4*0.5
        h=H.b.ray_cast(Vector((s*x,-0.4,z)),Vector((0,1,0))); w=0.0092*(1-t**2.4)*(0.70+0.30*min(1,t*4))
        pts.append((h[0],w))
    V=[];F=[]
    for p,w in pts:
        V+= [p+Vector((0,-0.0008,-w*0.5)),p+Vector((0,-0.0032,0.0)),p+Vector((0,-0.0008,w*0.6)),p+Vector((0,0.002,0))]
    for i in range(N):
        for j in range(4):
            a=i*4+j;b=i*4+(j+1)%4; F.append((a,b,b+4,a+4))
    F.append((3,2,1,0)); ob=mesh_ob('Braue',V,F); ob.data.materials.append(mat); return ob
