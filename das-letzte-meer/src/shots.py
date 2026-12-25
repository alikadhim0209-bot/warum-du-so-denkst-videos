from scene import *
from actor import *; from sets import *
import math
RES=(810,1440); SMP=3
def L(a,b,t): return a+(b-a)*t
def ez(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def V3(a,b,t): return Vector(a).lerp(Vector(b),t)
def hero_scene():
    bpy.ops.wm.open_mainfile(filepath=WD+'/blend/hero_raw.blend')
    for o in list(bpy.data.objects):
        if o.type in ('LIGHT','CAMERA'): bpy.data.objects.remove(o)
    return Hero()
def the_cam(loc,tgt,lens,roll=0):
    c=bpy.data.objects.get('Kamera')
    if not c: c=cam(loc,tgt,lens)
    c.location=loc; q=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y'); c.rotation_mode='QUATERNION'; c.rotation_quaternion=q@Quaternion((0,0,1),math.radians(roll)); c.data.lens=lens; bpy.context.scene.camera=c; return c
class S: 
    hold=2; warm=0; h=None; wind=(3,1,0.3)
    def pose(s,t): pass
    def windf(s,t): return s.wind
# ---- Kamera fuer den Schnitt "Meer -> kein Meer" (gleiche Einstellung)
def ship_cam(t): the_cam(V3((24,-31,2.7),(21.5,-28,3.0),ez(t/7.5)),(2.2,0,7.6),28)
class S1(S):
    dur=4.0
    def setup(s):
        clear(); s.o=ship(False); outline(s.o,0.018); amb('#5aa0e8',0.55); sun((48,0,62),3.4,'#fff3dc'); s.sea(); s.gulls()
    def sea(s):
        n=300; a=np.linspace(-1,1,n); ax=np.sign(a)*np.abs(a)**2.0*230; X,Y=np.meshgrid(ax+10,ax-8); s.X,s.Y=X.ravel(),Y.ravel(); F=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(n-1) for i in range(n-1)]
        o=mesh_ob('Meer',np.stack([s.X,s.Y,0*s.X],1),F); store_rest(o); s.seao=o
        m=mat_new('Wasser'); q=NT(m.node_tree); at=q.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; geo=q.add('ShaderNodeNewGeometry'); z=q.add('ShaderNodeSeparateXYZ',i={0:geo.outputs['Position']}).outputs[2]
        tm=q.add('ShaderNodeValue'); tm.name='Zeit'; mp=q.add('ShaderNodeMapping',i={'Vector':at}); cb=q.add('ShaderNodeCombineXYZ'); q.l.new(tm.outputs[0],cb.inputs[0]); q.l.new(cb.outputs[0],mp.inputs['Location'])
        nn=q.add('ShaderNodeTexNoise',i={'Vector':mp.outputs[0],'Scale':0.9,'Detail':3.0}).outputs[0]; fr=q.add('ShaderNodeLayerWeight',i={'Blend':0.5}).outputs['Facing']
        v=q.math('ADD',q.math('ADD',q.math('MULTIPLY',z,0.30),q.math('MULTIPLY',q.math('SUBTRACT',nn,0.5),0.9)),q.math('MULTIPLY',fr,0.42))
        r=q.add('ShaderNodeValToRGB',i={0:v}); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements; e[0].position=0; e[0].color=hexc('#0b3f9a'); e[1].position=0.22; e[1].color=hexc('#1263c4')
        for p_,c_ in ((0.36,'#1d8ade'),(0.50,'#38b4ea'),(0.63,'#7fdcf2'),(0.78,'#d8f8ff')): k=e.new(p_); k.color=hexc(c_)
        vo=q.add('ShaderNodeTexVoronoi',i={'Vector':mp.outputs[0],'Scale':0.55}); vo.feature='DISTANCE_TO_EDGE'; foam=q.math('MULTIPLY',q.step(vo.outputs[0],0.045,0.02),q.step(nn,0.52,0.60)); c=q.mix(foam,r.outputs[0],hexc('#eafcff'))
        ob=q.add('ShaderNodeSeparateXYZ',i={0:geo.outputs['Position']}).outputs; ex=q.math('DIVIDE',q.math('ADD',ob[0],-0.5),14.2); ey=q.math('DIVIDE',ob[1],3.9); d=q.math('ADD',q.math('MULTIPLY',ex,ex),q.math('MULTIPLY',ey,ey)); wk=q.math('MULTIPLY',q.step(q.math('ADD',d,q.math('MULTIPLY',q.math('SUBTRACT',nn,0.5),0.9)),1.28,1.18),1.0); c=q.mix(wk,c,hexc('#f2fdff'))
        em=q.add('ShaderNodeEmission',i={'Color':c}); q.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); av=q.add('ShaderNodeOutputAOV'); av.aov_name='ID'; av.inputs[1].default_value=0.05; o.data.materials.append(m)
    def height(s,X,Y,t):
        z=0
        for (kx,ky,a,w,p) in ((0.16,0.05,0.62,1.3,0),(0.10,-0.17,0.45,1.5,1),(0.31,0.22,0.22,2.2,2),(-0.42,0.36,0.13,2.6,3),(0.75,-0.4,0.08,3.4,1.5)): q=kx*X+ky*Y-w*t+p; z=z+a*(1-np.abs(np.sin(q*0.5+0.4*np.sin(q*0.7))))*1.3-a*0.45
        return z
    def gulls(s):
        s.g=[]; w=toon('Moewe','#ffffff','#a9b8dc','#6c7cb0',brush=0,rim=0,line_id=0.7)
        for i in range(7):
            V_=[(-0.5,0,0),(0.55,0,0),(0,0.14,0.05),(0,-0.14,0.05),(0.18,1.0,0.0),(-0.16,1.0,0.0),(-0.30,2.1,0.0),(0.18,-1.0,0.0),(-0.16,-1.0,0.0),(-0.30,-2.1,0.0)]; F=[(0,3,1,2),(2,4,5),(1,4,2),(5,4,6),(3,8,7),(1,3,7),(8,9,7)]; o=mesh_ob('Moewe',V_,F,False); o.data.materials.append(w); store_rest(o); s.g.append(o)
    def pose(s,t):
        z=s.height(s.X,s.Y,t); co=np.stack([s.X,s.Y,z],1).astype(np.float32); s.seao.data.vertices.foreach_set('co',co.ravel()); s.seao.data.update(); bpy.data.materials['Wasser'].node_tree.nodes['Zeit'].outputs[0].default_value=t*0.9
        s.o.location=(0,0,0.35+0.28*math.sin(t*1.3)); s.o.rotation_euler=(math.radians(3.2*math.sin(t*1.1)),math.radians(-2.2*math.sin(t*1.3+0.8)),0)
        for i,o in enumerate(s.g):
            a=i*1.7; o.location=(12-i*3.1+t*2.2,-14+4*math.sin(a)+i*0.8,8.5+2.6*math.sin(a*1.3)+0.4*math.sin(t*2+a)); o.rotation_euler=(0.25*math.sin(a+t),-0.1,0.15*math.sin(a)); f=math.sin(t*7+a*2)*0.55
            for k,(y,zz) in enumerate(((0,0),(0,0),(0.14,0),(-0.14,0),(1,.45),(1,.45),(2.1,.55),(-1,.45),(-1,.45),(-2.1,.55))): o.data.vertices[k].co.z=0.05*(k in(2,3))+zz*f
            sc=0.42; o.scale=(sc,sc,sc)
    def cam(s,t): ship_cam(t)
class S2(S):
    dur=3.6
    def setup(s):
        clear(); ground(sand_mat()); rocks(toon('Fels','#4b4a55','#23243a','#0f1020',brush=0.25,brush_scale=2,rim=0.4,line_id=0.12),110,9,9,75); o=ship(True); outline(o,0.018); o.location=(0.4,0.4,1.05); o.rotation_euler=[math.radians(a) for a in (17,-4,2)]
        for g in bpy.data.objects:
            if g.name.startswith('Boden'): 
                pass
        amb('#2f4a5c',0.42); sun((62,0,64),2.2,'#d6f2e6'); sun((-60,0,-18),2.4,'#8fe0cf',name='Kante')
    def cam(s,t): ship_cam(t+4.0)
class S3(S):
    dur=4.0; warm=26; wind=(4.2,-0.4,0.5)
    def setup(s):
        s.h=hero_scene(); s.h.hair_quiet(); dead_world(True,True,120,5,2.6,bones=(0.4,5,-0.6),wloc=(-13,62,0.6),wrot=(22,-4,150)); amb('#2c4658',0.42); sun((-58,0,14),3.0,'#c9f5e2',name='Kante'); sun((40,0,-60),0.75,'#7fb0c8')
    def y(s,t): return -1.0+t*1.02
    def pose(s,t): s.h.place((0,s.y(t),0.026),180); walk(s.h,t/1.24+0.1,0.82,(6,0,0)); s.h.p.apply(); s.h.wind_hair(t,0.9,0.55); s.h.rune(1.6)
    def windf(s,t): return (4.2+1.2*math.sin(t*2),-0.4,0.5+0.5*math.sin(t*3))
    def cam(s,t): y=s.y(t)*0.86; the_cam((-0.75+0.10*t,y-4.4,0.62+0.05*t),(0.12,y+2.0,1.62),29)
class S4(S):
    dur=2.8; warm=26; wind=(3.8,1.6,0.4)
    def setup(s):
        s.h=hero_scene(); dead_world(True,True,120,7,2.6,bones=(0.2,7,-0.6),wloc=(12,58,0.6)); amb('#33506a',0.40); sun((56,0,-42),2.1,'#e2f3e8'); sun((-60,0,-30),2.8,'#8ff0da',name='Kante')
    def y(s,t): return 1.0-t*1.02
    def pose(s,t): s.h.place((0,s.y(t),0.026),0); walk(s.h,t/1.24+0.55,0.82,(9,0,0)); s.h.p.apply(); s.h.wind_hair(t,0.9,0.30); s.h.expr(eyebrows_left_down=0.6,eyebrows_right_down=0.6,eye_left_slit=0.2,eye_right_slit=0.2); s.h.look(0,4,0.1); s.h.rune(1.6)
    def cam(s,t): y=s.y(t); the_cam((0.62,y-2.65-0.10*t,1.02),(-0.06,y,1.57),40)
class S5(S):
    dur=2.4; warm=22; wind=(4.4,1.0,0.8)
    def setup(s): s.h=hero_scene(); amb('#4a3048',0.42); sun((58,0,-46),1.9,'#ffd8c8'); s.k=sun((-55,0,-35),2.6,'#ff6a4a',name='Kante')
    def pose(s,t):
        s.h.place((0,0,0.026),0); stand_cover(s.h,1.2*math.sin(t*2),(4-4*ez((t-1.0)/0.25),0,0)); s.h.p.apply(); s.h.wind_hair(t,1.0,0.22+0.22*ez((t-1.0)/0.3)); o=ez((t-1.0)/0.17); b=1.0-o
        s.h.expr(eye_left_closure=b,eye_right_closure=b,eyebrows_left_down=0.35+0.55*o,eyebrows_right_down=0.35+0.55*o,eye_left_opened_up=0.0,eye_right_opened_up=0.0,eye_left_slit=0.32*o,eye_right_slit=0.32*o); s.h.look(0,0,(2.2*ez((t-1.05)/0.12)*(1-0.55*ez((t-1.25)/0.4)))); s.h.rune(2)
    def cam(s,t): p=ez((t-0.95)/0.25)*0.055+0.02*t; the_cam((0.115,-1.02+p,1.735),(0.004,-0.05,1.765),66)
class S6(S):
    dur=4.2; warm=26; wind=(-3.6,-1.8,0.5)
    def setup(s):
        s.h=hero_scene(); s.h.hair_quiet(); dead_world(False,False,130,11,3.0); o=ship(True); outline(o,0.02); o.location=(15,44,0.8); o.rotation_euler=[math.radians(a) for a in (20,-5,-20)]; s.l=leviathan(); [outline(s.l[k],0.04) for k in ('skull','jaw','neck')]; amb('#4a2434',0.40); sun((-64,0,8),3.2,'#ff7a45',name='Kante'); s.f=sun((55,0,-35),0.9,'#ff9a80',name='Front')
    def pose(s,t):
        s.h.place((0.0,0,0.026),180); stand_cover(s.h,0.8*math.sin(t*2.2),(-10*ez((t-0.8)/1.4),0,0)); s.h.p.apply(); s.h.wind_hair(t,1.0,0.7); s.h.rune(2.2); r=ez(t/2.9); q=s.l; q['root'].location=(L(0.2,-0.9,r),31,L(-17,16.5,r)+0.6*math.sin(t*1.7)); q['root'].scale=(1.75,)*3; q['root'].rotation_euler=(0,0,math.radians(L(-38,-20,r)))
        o=ez((t-2.2)/0.8); q['head'].rotation_euler=(math.radians(L(-26,14,ez(t/3.2))),math.radians(3*math.sin(t*1.3)),math.radians(L(10,-8,r))); q['jaw'].rotation_euler=(math.radians(4+27*o),0,0); q['jaw'].location=(0,0.2*o,-0.35*o)
    def cam(s,t): the_cam(V3((-0.95,-5.6,0.42),(-0.95,-5.0,0.42),ez(t/4.2)),(0.75,6,5.35),25,1.5)
class S7(S):
    dur=1.3; warm=14; wind=(2.4,1,0.2)
    def setup(s): s.h=hero_scene(); amb('#4a2a40',0.42); sun((55,0,-40),2.4,'#ffd0b8'); sun((-58,0,-30),2.6,'#ff6a4a',name='Kante')
    def pose(s,t): s.h.place((0,0,0.026),0); stand_cover(s.h,0,(0,0,0)); g=ez((t-0.30)/0.14); s.h.p.curl('r',(50+13*g,66+13*g,38+11*g),(16+8*g,22+8*g,26+8*g)); s.h.p.apply(); s.h.wind_hair(t,1,0.6); s.h.rune(1.5+7*ez((t-0.5)/0.25))
    def cam(s,t): the_cam((-0.78+0.03*t,-1.22,1.10),(-0.27,-0.26,1.37),62,-4)
class S8(S):
    dur=2.1; hold=1; warm=16; wind=(0.4,-3.2,0.6)
    def setup(s):
        s.h=hero_scene(); s.h.hair_quiet(); amb('#4a2434',0.45); sun((62,0,24),2.5,'#ffd9c0'); sun((-58,0,-24),3.2,'#ff6a3a',name='Kante'); s.l=leviathan(); [outline(s.l[k],0.035) for k in ('skull','jaw','neck')]; m=mat_new('Hieb'); n=NT(m.node_tree); em=n.add('ShaderNodeEmission',i={'Color':hexc('#8ffff2'),'Strength':1.6}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=0.02
        s.arc=mesh_ob('Hieb',[(0,0,0)]*82,[(i*2,i*2+1,i*2+3,i*2+2) for i in range(40)]); s.arc.data.materials.append(m)
    def k(s,t): 
        if t<1.45: return -0.06*ez(t/1.4)
        return -0.06+1.06*min(1,((t-1.45)/0.26))**1.6
    def pos(s,t): u=min(1,t/1.45); return Vector((0,2.1*t,1.4+2.3*math.sin(u*math.pi/2)-2.4*max(0,t-1.45)**1.4))
    def pose(s,t):
        s.h.place(s.pos(t),180); q=s.l; q['root'].location=(-1.0,L(27,21,ez(t/2.1)),L(5.0,4.0,ez(t/2.0))); q['root'].scale=(1.7,)*3; q['root'].rotation_euler=(0,0,math.radians(-5+3*math.sin(t*2))); o=ez(t/0.9); q['head'].rotation_euler=(math.radians(L(2,-10,o)),0,math.radians(3*math.sin(t*2.5))); q['jaw'].rotation_euler=(math.radians(12+26*o),0,0); q['jaw'].location=(0,0.2*o,-0.35*o)
        k=s.k(t); W0=s.h.rig.matrix_world.copy(); pts=[]
        for i in range(41): t2=t-0.14*i/40; M=(Matrix.Translation(s.pos(t2)-s.pos(t))@W0)@leap(s.h,s.k(t2)); pts.append((M@Vector((0,0,1.95)),M@Vector((0,0,0.95))))
        vis=s.k(t)-s.k(t-0.14)>0.06
        for i,(a,b) in enumerate(pts): s.arc.data.vertices[i*2].co=a if vis else (0,0,-50); s.arc.data.vertices[i*2+1].co=a.lerp(b,(1-i/40)**1.5) if vis else (0,0,-50)
        s.arc.data.update(); leap(s.h,k); s.h.p.apply(); s.h.wind_hair(t*1.6,1.1,0.0); s.h.rune(8)
    def cam(s,t): p=s.pos(t); u=ez((t-1.45)/0.3); the_cam((2.75,p.y-3.7+0.25*t,p.z+0.15+0.2*t),(-0.25,p.y+0.9,p.z+1.45-0.45*u),30,-8+5*t)
class S10(S):
    dur=6.0; warm=30; wind=(3.4,1.6,0.3)
    def setup(s): s.h=hero_scene(); dead_world(); amb('#3a3c66',0.32); sun((58,0,-38),2.3,'#ffe0b8',name='Haupt'); sun((-62,0,-28),3.0,'#ffb060',name='Kante')
    def windf(s,t): return (3.4+1.0*math.sin(t*1.7),1.6,0.3+0.5*math.sin(t*2.3))
    def pose(s,t): s.h.place((0,0,0.026),0); stand_cover(s.h,1.1*math.sin(t*1.9),(6-3*ez((t-1.2)/0.8),2*ez((t-1.2)/0.8),0)); s.h.p.apply(); s.h.wind_hair(t,0.9,0.26); b=ez((t-2.35)/0.09)*(1-ez((t-2.48)/0.10)); s.h.expr(eyebrows_left_down=0.6,eyebrows_right_down=0.6,eye_left_slit=0.15,eye_right_slit=0.15,eye_left_closure=b,eye_right_closure=b); s.h.look(0,0,0.5); s.h.rune(2+0.8*math.sin(t*2.5))
    def cam(s,t): the_cam(V3((0.62,-4.9,0.50),(0.50,-4.1,0.58),ez(t/6.0)),V3((0.02,0,1.42),(0.02,0,1.36),ez(t/6)),40)
ALL=dict(S1=S1,S2=S2,S3=S3,S4=S4,S5=S5,S6=S6,S7=S7,S8=S8,S10=S10)
def nfr(s): return int(round(s.dur*24/s.hold))
def sim(name):
    s=ALL[name](); s.setup(); 
    if not s.h: return
    dt=s.hold/24; s.pose(0); 
    for i in range(s.warm): s.h.sim(s.windf(0),1/20,sub=4,it=9)
    st=[]
    for i in range(nfr(s)): s.pose(i*dt); s.h.sim(s.windf(i*dt),dt,sub=7 if s.hold==2 else 5,it=10); st.append(s.h.cloth_state())
    np.savez(f'{WD}/exr/{name}_stoff.npz',**{k:np.stack([x[k] for x in st]).astype(np.float32) for k in st[0]}); print('SIM',name,len(st),flush=True)
def render(name,idx,res=RES,smp=SMP,out=None):
    s=ALL[name](); s.setup(); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; C=None; p=f'{WD}/exr/{name}_stoff.npz'
    if s.h and os.path.exists(p): C=dict(np.load(p))
    for i in idx:
        dst=f'{out or WD+"/exr"}/{name}_{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        t=i*s.hold/24; t0=time.time(); s.pose(t); 
        if C: s.h.cloth_set({k:v[min(i,len(v)-1)] for k,v in C.items()})
        s.cam(t); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); (R,f),cp=cam_info(sc.camera,sc); json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=t),open(dst+'.json','w')); print(f'R {name} {i} {time.time()-t0:.1f}s',flush=True)
if __name__=='__main__':
    m=sys.argv[1]; 
    if m=='sim': [sim(n) for n in sys.argv[2:]]
    if m=='test': os.makedirs(WD+'/exr/t',exist_ok=True); render(sys.argv[2],[int(x) for x in sys.argv[3].split(',')],(540,960),4,WD+'/exr/t')
    if m=='final': render(sys.argv[2],[int(x) for x in sys.argv[3].split(',')],RES,SMP,WD+'/exr/t')
    if m=='render':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for nm in sys.argv[4:]: render(nm,list(range(nfr(ALL[nm])))[k::n])
    quit_()
