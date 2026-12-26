import bpy, math, numpy as np
from mathutils import Vector, Matrix
from pose import *; from cloth import *; from look import *
class Hero:
    def __init__(s):
        O=bpy.data.objects; s.rig=O['Rig']; s.p=Pose(s.rig); s.wp=O['Ankerklinge']; s.eyes=[O['Auge_l'],O['Auge_r']]; s.eye0=[e.matrix_basis.copy() for e in s.eyes]
        s.hair=O['Haare']; s.faces=[O[n] for n in ('Koerper','WimpernOben','WimpernUnten','Zaehne','Zunge') if n in O]
        s.cl={}
        for nm,kb in (('Mantelschoesse',0.32),('Schalenden',0.16)):
            o=O[nm]; me=o.data; n=len(me.vertices); co=np.array([v.co for v in me.vertices]); F=np.array([p.vertices[:] for p in me.polygons]); gi=o.vertex_groups['Pin'].index; pin=np.zeros(n)
            W=[]
            for v in me.vertices:
                w={}
                for g in v.groups:
                    if g.group==gi: pin[v.index]=g.weight
                    else: w[o.vertex_groups[g.group].name]=g.weight
                W.append(w)
            for m in list(o.modifiers): o.modifiers.remove(m)
            o.parent=None; o.matrix_world=Matrix.Identity(4)
            th=o.modifiers.new('Dicke','SOLIDIFY'); th.thickness=0.005; th.offset=0; sb=o.modifiers.new('Glatt','SUBSURF'); sb.levels=sb.render_levels=1; outline(o,0.0022); me.shade_smooth()
            E,B=grid_edges(F,n); s.cl[nm]=dict(o=o,co=co,F=F,pin=pin,W=W,E=E,B=B,kb=kb,sim=None)
        s.M=Matrix.Identity(4)
    def skin(s,c):
        out=np.empty_like(c['co']); D={n:(np.array(s.p.D[n]),np.array(s.p.P[n]),np.array(s.p.b[n]['h'])) for n in ('pelvis','spine_01','spine_03')}
        for i,(x,w) in enumerate(zip(c['co'],c['W'])):
            t=0; a=np.zeros(3)
            for n,k in w.items():
                d=D.get(n) or (np.array(s.p.D[n]),np.array(s.p.P[n]),np.array(s.p.b[n]['h'])); a+=k*(d[0]@(x-d[2])+d[1]); t+=k
            out[i]=a/t
        M=np.array(s.rig.matrix_world); return out@M[:3,:3].T+M[:3,3]
    def caps(s):
        M=s.rig.matrix_world; P=lambda n: np.array(M@s.p.P[n]); T=lambda n: np.array(M@s.p.tail(n)); c=[]
        for q in 'lr':
            c+=[(P('thigh_'+q),P('calf_'+q),0.118,0.082),(P('calf_'+q),P('foot_'+q),0.086,0.072),(P('foot_'+q),T('foot_'+q),0.07,0.06),(P('upperarm_'+q),P('lowerarm_'+q),0.075,0.055),(P('lowerarm_'+q),P('hand_'+q),0.058,0.045)]
        c+=[(P('pelvis')+np.array([0,0,-0.02]),P('spine_03'),0.150,0.160),(P('spine_03'),P('neck_01'),0.17,0.10),(P('neck_01'),P('head')+np.array([0,0,0.08]),0.10,0.13)]; return c
    def sim(s,wind,dt=1/24,first=False,**k):
        """Stoff einen Schritt weiter rechnen"""
        cp=s.caps()
        for nm,c in s.cl.items():
            tg=s.skin(c)
            if c['sim'] is None: c['sim']=Cloth(tg,c['E'],c['B'],c['pin'],c['kb'],seed=len(nm)); 
            c['sim'].step(tg,np.array(wind)*(1.0 if nm[0]=='M' else 1.25),cp,dt,faces=c['F'],drag=2.0 if nm[0]=='M' else 3.2,**k)
    def cloth_state(s): return {n:c['sim'].x.copy() for n,c in s.cl.items()}
    def cloth_set(s,st):
        for n,x in st.items(): me=s.cl[n]['o'].data; me.vertices.foreach_set('co',np.asarray(x,dtype=np.float32).ravel()); me.update()
    def expr(s,**k):
        for o in s.faces:
            if o.data.shape_keys:
                for kb in o.data.shape_keys.key_blocks[1:]: kb.value=k.get(kb.name.replace('-','_'),0)
    def look(s,yaw=0,pitch=0,glow=0.0):
        for e,b in zip(s.eyes,s.eye0): e.matrix_basis=b@(b.to_3x3().inverted()@Matrix.Rotation(math.radians(yaw),3,'Z')@Matrix.Rotation(math.radians(pitch),3,'X')@b.to_3x3()).to_4x4()
        bpy.data.materials['Auge'].node_tree.nodes['Glut'].outputs[0].default_value=glow
    def wind_hair(s,t,amt=1.0,pull=0.0,freq=5.0):
        k=s.hair.data.shape_keys.key_blocks; k['wSin'].value=amt*math.sin(t*freq); k['wCos'].value=amt*math.cos(t*freq); k['wZug'].value=pull
    def place(s,loc,yaw=0): s.rig.matrix_world=Matrix.Translation(loc)@Matrix.Rotation(math.radians(yaw),4,'Z'); s.M=s.rig.matrix_world.copy()
    def weapon(s,M): s.wp.matrix_world=s.rig.matrix_world@M
    def hair_quiet(s,th=0.45):
        """Haar aus der Ferne: ruhige Flaechen, duenne Linien, kein Glitzern"""
        m=toon('HaarRuhig','#c3cbdc','#97a1c0','#6d76a0',t1=0.40,t2=0.10,soft=0.05,brush=0.0,rim=0,spec=0,line_id=0.35); me=s.hair.data
        for i,q in enumerate(me.materials):
            if q and q.name.startswith('Haar') and q.name!='HaarRuhig': me.materials[i]=m
        for q in s.hair.modifiers:
            if q.type=='SOLIDIFY' and q.name=='Kontur': q.thickness*=th
    def rune(s,g): bpy.data.materials['Rune'].node_tree.nodes['Glut'].outputs[0].default_value=g
# ---- Posen (im Raum der Figur: -Y vorn, +X seine linke Seite) ----
def base(p): p.reset()
def stand_planted(h,br=0.0,head=(0,0,0)):
    """Ruhig stehend, Ankerklinge vor sich in den Boden gerammt, beide Haende auf dem Knauf-Griff"""
    p=h.p; p.reset(); p.loc=V(0,0.02,-0.035); p.calc()
    p.rot('spine_01',X,5+br); p.rot('spine_02',X,4); p.rot('spine_03',X,3+br); p.rot('neck_01',X,-4); p.rot('head',X,-2+head[0]); p.rot('head',Z,head[1]); p.rot('head',Y,head[2])
    top=V(0.0,-0.44,1.36); ax=V(0,0.02,1)            # Waffe Spitze unten: Achse der Waffe zeigt nach unten
    h.weapon(weapon_matrix(top,-ax,V(0,1,0),0.0))
    p.rot('clavicle_r',Y,4); p.rot('clavicle_l',Y,-4)
    p.hold('r',top+V(0,0,-0.055),ax,V(0.80,-0.60,0.0),V(-1,0.35,-0.30)); p.hold('l',top+V(0,0,0.070),ax,V(-0.80,-0.60,0.0),V(1,0.35,-0.30))
    p.foot('l',V(0.25,-0.02,0.082),V(0.25,-1,0),0,12); p.foot('r',V(-0.24,0.05,0.082),V(-0.25,-1,0),0,-14)
def arm_hang(p,q,out=0.26,fwd=0.0,bend=0.25,fist=(70,88,55)):
    s=1 if q=='l' else -1; Dt=p.D['spine_03']; up=Dt@V(s*out,-fwd,-1); lo=Dt@V(s*out*0.35,-fwd-bend,-1); p.aim('upperarm_'+q,up,s*-8); p.aim('lowerarm_'+q,lo,s*-22); p.aim('hand_'+q,Dt@V(s*0.02,-fwd-bend*1.1,-1)); p.fist(q,fist)
def shoulder_carry(h,dz=0.0,tilt=0.0):
    """Ankerklinge liegt auf der rechten Schulter, rechte Hand am Griff"""
    p=h.p; D=p.D['spine_03']; o0=p.P['spine_03']; r0=p.b['spine_03']['h']; T=lambda v: o0+D@(v-r0)
    o=T(V(-0.262,-0.285,1.262+dz)); S=T(V(-0.302-tilt,0.010,1.702)); ax=(S-o).normalized(); flat_=D@V(0,-0.75,0.66); h.weapon(weapon_matrix(o,ax,flat_,0.02))
    p.hold('r',o,ax,D@V(0.72,-0.58,-0.22),D@V(-1.0,0.15,-0.75))
def stand_cover(h,br=0.0,head=(6,0,0)):
    p=h.p; p.reset(); p.loc=V(0.015,0.0,-0.030); p.calc(); p.rot('pelvis',Z,-8); p.rot('spine_01',X,3+br*0.6); p.rot('spine_02',Z,5); p.rot('spine_03',X,3+br); p.rot('spine_03',Z,6); p.rot('neck_01',X,-3); p.rot('head',X,-1+head[0]); p.rot('head',Z,-3+head[1]); p.rot('head',Y,head[2])
    p.rot('clavicle_r',Y,5); shoulder_carry(h); arm_hang(p,'l',0.34,0.02,0.30); p.foot('l',V(0.215,-0.13,0.082),V(0.22,-1,0),0,16); p.foot('r',V(-0.20,0.14,0.082),V(-0.35,-1,0),0,-24)
def walk(h,ph,speed=0.78,head=(4,0,0),heavy=1.0):
    """Schwerer Gang; ph in Schritten (1 = ein Doppelschritt)"""
    p=h.p; a=2*math.pi*ph; p.reset(); p.loc=V(0.022*math.sin(a),0,-0.050+0.022*math.cos(2*a)); p.calc()
    p.rot('pelvis',Z,-7*math.cos(a)); p.rot('pelvis',Y,-2.5*math.sin(a)); p.rot('spine_01',X,5*heavy); p.rot('spine_02',Z,7*math.cos(a)); p.rot('spine_03',Z,6*math.cos(a)); p.rot('spine_03',X,4*heavy); p.rot('spine_03',Y,2.0*math.sin(a)); p.rot('neck_01',X,-4); p.rot('neck_01',Z,-5*math.cos(a)); p.rot('head',X,-2+head[0]); p.rot('head',Z,head[1])
    p.rot('clavicle_r',Y,5); shoulder_carry(h); sw=math.cos(a); arm_hang(p,'l',0.24,-0.34*sw,0.20+0.22*max(0,-sw))
    for q,s,of in (('l',1,0.0),('r',-1,0.5)):
        f=(ph+of)%1.0; st=0.60
        if f<st: u=f/st; y=-speed*0.5*(1-2*u)*0.98; z=0; pit=(-20*(1-u/0.18) if u<0.18 else 0)+(28*max(0,(u-0.68)/0.32)**1.3); lift=0.075*max(0,(u-0.68)/0.32)**1.4
        else: u=(f-st)/(1-st); e=u*u*(3-2*u); y=speed*0.5*(1-2*e)*0.98; lift=0.075*(1-u)**1.5+0.115*math.sin(math.pi*u)**1.2; pit=28*(1-u)**1.2+(-20)*u**2
        p.foot(q,V(s*0.125,y-0.0,0.082+lift),V(s*0.10,-1,0),pit,s*7)
def leap(h,k,turn=0.0):
    """Sprungschlag: k=0 ausgeholt ueber Kopf, k=1 durchgezogen nach vorn unten"""
    p=h.p; e=k; p.reset(); p.calc(); L=lambda a,b: a+(b-a)*e
    p.rot('pelvis',X,L(-8,24)); p.rot('pelvis',Z,L(16,-12)+turn); p.rot('spine_01',X,L(-9,12)); p.rot('spine_02',X,L(-9,10)); p.rot('spine_03',X,L(-6,8)); p.rot('spine_03',Z,L(12,-14)); p.rot('neck_01',X,L(10,-14)); p.rot('head',X,L(6,-14)); p.rot('head',Z,L(-10,8))
    p.rot('clavicle_r',Y,L(18,4)); p.rot('clavicle_l',Y,L(-18,-4))
    D=p.D['spine_03']; o0=p.P['spine_03']; r0=p.b['spine_03']['h']; T=lambda v: o0+D@(v-r0); th=math.radians(L(62,-58)); s,c=math.sin(th),math.cos(th); ph=math.radians(L(10,-62)); C=V(0,-0.03,1.50); r=L(0.475,0.47)
    o=T(C+V(0,math.sin(ph)*r,math.cos(ph)*r)); ax=(D@V(0.0,s,c)).normalized(); f=D@V(0,-c,s); M=weapon_matrix(o,ax,D@V(1,0,0),0.0); h.weapon(M)
    p.hold('r',o+ax*0.085,ax,f,D@V(-1,-0.35,-0.15)); p.hold('l',o-ax*0.075,ax,f,D@V(1,-0.35,-0.15))
    pd=p.D['pelvis']; p.aim('thigh_r',pd@V(-0.18,L(-0.95,-0.45),L(-0.45,-0.95))); p.aim('calf_r',pd@V(-0.05,L(0.70,0.65),L(-0.80,-0.80))); p.aim('foot_r',pd@V(-0.1,L(-0.35,-0.2),-1)); p.aim('thigh_l',pd@V(0.20,L(0.30,-0.65),-0.95)); p.aim('calf_l',pd@V(0.05,L(0.95,0.85),L(-0.45,-0.65))); p.aim('foot_l',pd@V(0.05,L(0.6,0.2),-0.9))
    return M
def stand_power(h,br=0.0,head=(0,0,0)):
    """Breitbeinig, das Riesenschwert einhaendig aufrecht neben sich, linke Faust geballt"""
    p=h.p; p.reset(); p.loc=V(0.02,0,-0.045); p.calc(); p.rot('pelvis',Z,-6); p.rot('spine_01',X,2+br*.6); p.rot('spine_02',X,-3); p.rot('spine_03',X,-3+br); p.rot('spine_03',Z,4); p.rot('neck_01',X,3); p.rot('head',X,2+head[0]); p.rot('head',Z,-6+head[1]); p.rot('head',Y,head[2])
    p.rot('clavicle_r',Y,6); p.rot('clavicle_l',Y,-3); o=V(-.52,-.30,1.06); ax=V(-.15,-.02,1).normalized(); h.weapon(weapon_matrix(o,ax,V(-.10,-1,0),0.0)); p.hold('r',o,ax,V(.55,-.83,0),V(-1,.55,-.35)); arm_hang(p,'l',.42,.06,.42,(74,92,58)); p.foot('l',V(.27,-.10,.082),V(.25,-1,0),0,20); p.foot('r',V(-.26,.08,.082),V(-.35,-1,0),0,-26)
    M=weapon_matrix(o,ax,V(-.10,-1,0),0.0); return M
