"""hotel bed photo with simulated bedding -> /tmp/bett/raw.png (then grain, gamma .86 -> fotos/hotelbett.jpg).   python3 assets/props/make_hotelbett.py 1100 72 2.15"""
import sys,os,math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../../lib')
import numpy as np,bpy,common,props as p
from mathutils import Vector
from props import MB,pbr,texmat,lathe
from world import srgb,kelvin
common.reset(); p._mc.clear(); sc=bpy.context.scene; col=p._col()
lin=texmat('laken','Fabric031_1K-JPG_Color.jpg','Fabric031_1K-JPG_NormalGL.jpg',.25,'#f4f2ec',(.8,.95),.15,0.,2.0,.5)
def tap(name,x0,x1,z0,z1,y,c1,c2):   # striped wallpaper
    pass
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=srgb('#3a4252'); w.node_tree.nodes['Background'].inputs[1].default_value=.10
b=MB(2); wall=pbr('hotelwand','#a89a86',.9,bump=.25,bscale=220,var=.03); fl=pbr('teppich','#4b4a50',.98,bump=1.,bscale=420,var=.15)
b.quad([(-3,1.1,0),(3,1.1,0),(3,1.1,2.7),(-3,1.1,2.7)],wall); b.quad([(2.3,-4,0),(2.3,1.1,0),(2.3,1.1,2.7),(2.3,-4,2.7)][::-1],wall); b.quad([(-3,-4,0),(3,-4,0),(3,1.1,0),(-3,1.1,0)],fl)
b.quad([(-3,-4,2.5),(3,-4,2.5),(3,1.1,2.5),(-3,1.1,2.5)][::-1],pbr('decke_z','#d9d4ca',.9)); b.box((0,1.085,.05),(6,.02,.09),pbr('leiste','#d8d2c6',.5),bevel=.003)
wood=p.wood('nuss'); hb=pbr('kopfteil','#4d5a5e',.95,bump=.6,bscale=700,var=.06)
b.box((0,.99,.15),(3.6,.0,.0) if 0 else (1.84,.02,.2),wood)
b.box((0,1.06,.66),(2.9,.05,1.02),wood,bevel=.004)
for i in range(4): b.box(((i-1.5)*.46,1.0,.80),(.452,.09,.70),hb,bevel=.03)
b.box((0,-.02,.14),(1.80,2.0,.22),pbr('boxspring','#4d5a5e',.95,bump=.6,bscale=700),bevel=.02); b.box((0,-.02,.38),(1.80,2.0,.25),lin,bevel=.05)
for s in (-1,1):
    b.box((s*1.22,.84,.40),(.46,.40,.20),wood,bevel=.004); b.box((s*1.22,.636,.40),(.44,.008,.17),wood,bevel=.003); b.box((s*1.22,.625,.40),(.10,.012,.010),p.brass(),bevel=.002)
    lathe(b,[(0,0),(.07,0),(.075,.012),(.012,.022),(.010,.30),(0,.30)],(s*1.24,.88,.50),p.brass())
    sh=bpy.data.materials.new('schirm'); sh.use_nodes=True; bs=sh.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value=srgb('#efe4cc'); bs.inputs['Roughness'].default_value=.9
    if s>0: bs.inputs['Emission Color'].default_value=(*kelvin(2900)[:3],1); bs.inputs['Emission Strength'].default_value=3.2
    lathe(b,[(.115,.44),(.135,.24)],(s*1.24,.88,.50),sh,64,0)
b.box((1.10,.74,.503),(.10,.07,.006),pbr('block','#efece2',.7),bevel=.001)
# picture above bed
b.box((0,1.085,1.68),(.92,.03,.56),pbr('rahmen','#2a2622',.4),bevel=.003); b.box((0,1.068,1.68),(.86,.01,.50),pbr('passep','#e6e0d2',.8)); b.box((0,1.062,1.68),(.62,.006,.30),pbr('bild','#7f8f8c',.8,var=.8))
# curtain on the left
u=np.linspace(-2.9,-2.05,240); z=np.linspace(.02,2.7,8); U,Z=np.meshgrid(u,z,indexing='ij'); b.grid(np.stack([U,.92+.045*np.sin(U*62)+.02*np.sin(U*23+1),Z],-1),pbr('vorhang','#6c6a66',.95,bump=.4,bscale=600),None,True)
b.obj('zimmer',col)
def cloth(name,V,F,mat,frames,pressure=0,mass=.35,bend=.6,thick=0,sub=1,pin=None,shrink=0.):
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); o=bpy.data.objects.new(name,me); col.objects.link(o); [setattr(q,'use_smooth',True) for q in me.polygons]
    uv=me.uv_layers.new(name='UVMap'); 
    for l in me.loops: c=me.vertices[l.vertex_index].co; uv.data[l.index].uv=(c.x,c.y+c.z*.6)
    m=o.modifiers.new('c','CLOTH'); s=m.settings; s.quality=6; s.mass=mass; s.tension_stiffness=s.compression_stiffness=18; s.shear_stiffness=6; s.bending_stiffness=bend; s.tension_damping=s.compression_damping=8; s.air_damping=2; s.shrink_min=shrink
    if pressure: s.use_pressure=True; s.uniform_pressure_force=pressure
    c=m.collision_settings; c.collision_quality=3; c.distance_min=.006; c.use_self_collision=True; c.self_distance_min=.005; m.point_cache.frame_end=frames; return o
def coll(o,t=.006): m=o.modifiers.new('k','COLLISION'); o.collision.thickness_outer=t; o.collision.cloth_friction=12
def bake(o,frames,sub=2,thick=0):
    sc.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data=me; sc.frame_set(1)
    if thick: q=o.modifiers.new('t','SOLIDIFY'); q.thickness=thick; q.offset=1
    q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub; return o
def bag(cx,cy,cz,w,h,rot,n=34,gap=.02):
    """two sheets sewn at the rim, inflates to a cushion"""
    m=int(n*h/w); V=[];F=[];ix={}
    for s in (0,1):
        for i in range(n+1):
            for j in range(m+1):
                rim=i in(0,n) or j in(0,m)
                if s and rim: ix[s,i,j]=ix[0,i,j]; continue
                ix[s,i,j]=len(V); k=(1-abs(2*i/n-1)**6)*(1-abs(2*j/m-1)**6); V.append(tuple(np.array(((i/n-.5)*w,(j/m-.5)*h,(gap*k if s==0 else -gap*k)))@p.rx(rot).T+(cx,cy,cz)))
        for i in range(n):
            for j in range(m): f=[ix[s,i,j],ix[s,i+1,j],ix[s,i+1,j+1],ix[s,i,j+1]]; F.append(f if s==0 else f[::-1])
    return V,F
# collision proxies
def box(c,s): bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.scale=s; o.hide_render=True; coll(o); return o
K=[box((0,-.02,.255),(1.80,2.0,.49)),box((0,.99,.7),(2.9,.10,1.1)),box((0,0,-.05),(8,8,.1))]
rng=np.random.default_rng(4)
duv=None
# duvet: thick bag, wider than the bed, thrown over it
V,F=bag(0,-.36,.66,2.16,1.72,0,n=84,gap=.03); V=[(x+.004*math.sin(9*y+x*4),y,z+.012*math.sin(x*7+1)*math.cos(y*6)) for x,y,z in V]
duv=cloth('decke',V,F,lin,60,pressure=4.5,mass=.30,bend=.35,shrink=-.05); bake(duv,60); coll(duv,.004)
P=[]
for i,(x,y,z,r) in enumerate(((-.45,.60,.86,34),(.45,.61,.86,33))):
    V,F=bag(x,y,z,.78,.54,r+22,n=36,gap=.05); o=cloth('kissen%d'%i,V,F,lin,45,pressure=26,mass=.30,bend=.5,shrink=-.03); bake(o,45); coll(o); P.append(o)
for o in [duv]+P: o.data.materials.clear(); o.data.materials.append(lin); [setattr(q,'use_smooth',True) for q in o.data.polygons]
l=bpy.data.lights.new('l','POINT'); l.energy=26; l.color=kelvin(2900)[:3]; l.shadow_soft_size=.05; o=bpy.data.objects.new('l',l); o.location=(1.24,.88,.84); col.objects.link(o)
common.area((-1.4,-2.8,2.5),(0,.2,.5),1.4,46,kelvin(4200)); common.camera((-.80,-2.55,1.58),(.22,.42,.60),31,8); sc.view_settings.use_white_balance=True; sc.view_settings.white_balance_temperature=4700; sc.view_settings.white_balance_tint=18
sc.cycles.max_bounces=8; common.render('/tmp/bett/raw.png',int(sys.argv[1]),int(sys.argv[1]),int(sys.argv[2]),0,exposure=float(sys.argv[3]))
