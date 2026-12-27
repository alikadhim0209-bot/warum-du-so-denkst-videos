"""Kampf-Baukasten: Schluesselbilder, Held mit Mond und Sonne, biegsames Ungeheuer, Effekte"""
from scene import *
from actor import *; from sets import *; from world import leviathan, ship, tube, sand_mat
import waffe_held as wh, math, random, json, bmesh
from mathutils import noise, Quaternion
from waffe_held import FEUER, MONDF, SONNEF, leuchtstoff, T_
GEIST=(('#0d4a50',1.0),('#27b8a4',1.3),('#eafff2',1.7))
def ez(t): t=max(0.,min(1.,t)); return t*t*(3-2*t)
def rein(t): t=max(0.,min(1.,t)); return t*t
def raus(t): t=max(0.,min(1.,t)); return 1-(1-t)**2.2
def L(a,b,t): return a+(b-a)*t
EASE=dict(s=ez,i=rein,o=raus,l=lambda t:max(0.,min(1.,t)),h=lambda t:0. if t<1 else 1.)
def mix(a,b,u): return tuple(x+(y-x)*u for x,y in zip(a,b)) if isinstance(a,(tuple,list)) else a+(b-a)*u
class Keys:
    """[(zeit, dict, ease)], jede Groesse wird fuer sich zwischen ihren eigenen Schluesseln gemischt"""
    def __init__(s,K,grund={}):
        s.K={k:[(-1e3,v,'s')] for k,v in grund.items()}
        for q in K:
            t,d=q[0],q[1]; e=q[2] if len(q)>2 else 's'
            for k,v in d.items():
                l=s.K.setdefault(k,[]); 
                if len(l)==1 and l[0][0]==-1e3: l[0]=(-1e3,v,'s')
                l.append((t,v,e))
    def __call__(s,t):
        o={}
        for k,l in s.K.items():
            if t<=l[0][0]: o[k]=l[0][1]; continue
            if t>=l[-1][0]: o[k]=l[-1][1]; continue
            for a,b in zip(l,l[1:]):
                if a[0]<=t<b[0]: o[k]=mix(a[1],b[1],EASE[b[2]]((t-a[0])/(b[0]-a[0]))); break
        return o
# ------------------------------------------------------------------ Held
RUHE=dict(pos=(0,0,.026),yaw=0.,flip=0.,roll=0.,drop=.055,py=0.,byaw=-6.,bx=0.,lean=0.,dreh=0.,kopfx=0.,kopfz=0.,fl=(.30,-.12,.082),fr=(-.29,.09,.082),flp=0.,frp=0.,fly=22.,fry=-26.,pl=(.25,-1,0),pr=(-.35,-1,0),
  ro=(-.50,-.27,1.27),ra=(.15,.15,1),rf=(.45,-.90,.1),rp=(-1,.45,-.55),rn=(0,1,-.15),lo=(.50,-.27,1.27),la=(-.15,.15,1),lf=(-.45,-.90,.1),lp=(1,.45,-.55),ln=(0,1,-.15),kx=.5,kk=.9,kz=.10,frei=0.,kw=(0,0,0),auf=0.,glow=.4,schlitz=.1,zu=0.,braue=.5)
UNTEN=dict(ro=(-.52,-.06,.98),ra=(-.90,.22,.30),rf=(-.35,-.25,-.9),rp=(-.4,1,.1),rn=(.2,1,0),lo=(.52,-.06,.98),la=(.90,.22,.30),lf=(.35,-.25,-.9),lp=(.4,1,.1),ln=(-.2,1,0))
OBEN=dict(ro=(-.50,-.25,1.34),ra=(.15,.10,1),rf=(.45,-.90,.1),rp=(-1,.45,-.55),rn=(0,1,-.10),lo=(.50,-.25,1.34),la=(-.15,.10,1),lf=(-.45,-.90,.1),lp=(1,.45,-.55),ln=(0,1,-.10))
SCHILD=dict(ro=(-.40,-.58,1.12),ra=(.10,-.22,1),rf=(.30,-.95,-.15),rp=(-1,.2,-.8),rn=(0,1,.22),lo=(.40,-.58,1.12),la=(-.10,-.22,1),lf=(-.30,-.95,-.15),lp=(1,.2,-.8),ln=(0,1,.22))
WEIT=dict(ro=(-.66,-.26,1.40),ra=(-.34,-.10,1),rf=(-.9,-.45,-.2),rp=(-.2,.7,-1),rn=(0,1,.1),lo=(.66,-.26,1.40),la=(.34,-.10,1),lf=(.9,-.45,-.2),lp=(.2,.7,-1),ln=(0,1,.1))
class Held:
    def __init__(s,datei='held2_81_neu'):
        bpy.ops.wm.open_mainfile(filepath=f'{WD}/blend/{datei}.blend')
        for o in list(bpy.data.objects):
            if o.type in ('LIGHT','CAMERA'): bpy.data.objects.remove(o)
        s.h=Hero(); s.p=s.h.p; s.D=wh.MondSonne(s.h); s.seilx=None; s.kern_=V(0,0,0)
        import narben_an as NA; w=f'{WD}/narben_wahl.json'; s.wahl=json.load(open(w)) if os.path.exists(w) else dict(g=0,k=0); NA.gesicht(s.wahl['g']); NA.koerper(s.wahl['k'])   # dunkle Augen und gewaehlte Narben
    def rig_M(s,a,rel=False):
        c=T_(0,0,1.0); R=Matrix.Rotation(math.radians(a['yaw']),4,'Z')@Matrix.Rotation(math.radians(a['roll']),4,'Y')@Matrix.Rotation(math.radians(a['flip']),4,'X'); M=c@R@c.inverted(); return (Matrix.Identity(4) if rel else T_(*a['pos']))@M
    def klinge(s,a,q,rel=False): return s.rig_M(a,rel)@wh.weapon_matrix(V(*a[q+'o']),V(*a[q+'a']).normalized(),V(*a[q+'n']),0.0)
    def fokus(s,M,q): m=s.D.mitte.copy(); m.x*=1 if q=='r' else -1; return M@m
    def stelle(s,a,rel=False,lhand=None,klinge_l=None):
        """Pose setzen; klinge_l: eigene Weltmatrix fuer die linke Klinge (fliegt an der Kette)"""
        p,h=s.p,s.h; h.rig.matrix_world=s.rig_M(a,rel); h.M=h.rig.matrix_world.copy(); p.reset(); p.loc=V(0,a['py'],-a['drop']); p.calc(); l=a['lean']
        p.rot('pelvis',Z,a['byaw']); p.rot('pelvis',X,a['bx']); p.rot('spine_01',X,3+l); p.rot('spine_02',X,-2+l*.5); p.rot('spine_03',X,-3); p.rot('spine_03',Z,a['dreh']); p.rot('neck_01',X,3-l*.6); p.rot('head',X,2-l*.4+a['kopfx']); p.rot('head',Z,-(a['byaw']+a['dreh'])*.6+a['kopfz'])
        p.foot('l',V(*a['fl']),V(*a['pl']),a['flp'],a['fly']); p.foot('r',V(*a['fr']),V(*a['pr']),a['frp'],a['fry']); M={}
        for q in 'rl':
            if q=='l' and klinge_l is not None: M[q]=klinge_l; continue
            o,ax=V(*a[q+'o']),V(*a[q+'a']).normalized(); M[q]=s.klinge(a,q,rel); p.hold(q,o,ax,V(*a[q+'f']),V(*a[q+'p']),(70,84,52),(24,34,38))
        if lhand: lhand(p)
        p.apply(); D=s.D
        for q in 'rl': D.teil[q].matrix_world=M[q]
        u=a['kx']; r_,l_=s.fokus(M['r'],'r'),s.fokus(M['l'],'l'); K=r_.lerp(l_,u)+V(0,0,a['kz']); K=K.lerp(V(*a['kw']),a['frei']); s.kern_=K; Q=M['r'].to_3x3().normalized() if u<.5 else M['l'].to_3x3().normalized() if u>.5 else h.rig.matrix_world.to_3x3().normalized(); Q=Q@Matrix.Rotation(a['auf'],3,'Y'); D.kern(K,a['kk'],Q); bpy.context.view_layer.update(); D.glutlicht()
        s.enden=[M[q]@D.oese for q in 'rl']; s.M=M
    def gesicht(s,a,t,wind=.6,zug=.25):
        s.h.expr(eye_left_closure=a['zu'],eye_right_closure=a['zu'],eyebrows_left_down=a['braue'],eyebrows_right_down=a['braue'],eye_left_slit=a['schlitz'],eye_right_slit=a['schlitz']); s.h.look(0,0,a['glow']*.10); s.h.wind_hair(t,wind,zug)
    def seil_schritt(s,n=26,erst=False,straff=False,boden=.02):
        a,b=[np.array(e) for e in s.enden]; D=s.D
        if straff: x=a*(1-np.linspace(0,1,D.N)[:,None])+b*np.linspace(0,1,D.N)[:,None]; s.seilx=x; return x
        N=D.N; Ln=max(D.LEN,np.linalg.norm(a-b)*1.04); l=Ln/(N-1); caps=s.h.caps(); r=.030
        if s.seilx is None or erst: t=np.linspace(0,1,N)[:,None]; s.seilx=a*(1-t)+b*t+np.array([0,-.10,-.25])*(4*t*(1-t)); s.seilv=np.zeros_like(s.seilx); n=300
        x,v=s.seilx.copy(),s.seilv.copy(); a0,b0=x[0].copy(),x[-1].copy()
        for i in range(n):
            f=(i+1)/n; P,Q=a0+(a-a0)*f,b0+(b-b0)*f; y=x+v*.94+np.array([0,0,-.0012])
            for _ in range(10):
                y[0],y[-1]=P,Q
                for k in(0,1):
                    d=y[k+1::2]-y[k:-1:2]; e=np.linalg.norm(d,axis=1)[:,None]+1e-9; c=d*(1-l/e)*.5; y[k:-1:2]+=c; y[k+1::2]-=c
            for A,B,ra,rb in caps:
                ab=B-A; u=np.clip(((y-A)@ab)/(ab@ab),0,1); d=y-(A+u[:,None]*ab); e=np.linalg.norm(d,axis=1); R=ra+(rb-ra)*u+r; m=(e<R)&(np.arange(N)>3)&(np.arange(N)<N-4); y[m]+=d[m]*((R[m]/np.maximum(e[m],1e-6))-1)[:,None]
            y[:,2]=np.maximum(y[:,2],boden); y[0],y[-1]=P,Q; v=np.clip(y-x,-.05,.05); x=y
        s.seilx,s.seilv=x,v; return x
    def seil_zeigen(s,x):
        D=s.D
        if D.K: me=D.K.data; bpy.data.objects.remove(D.K); bpy.data.meshes.remove(me)
        D.K=D.T.kette([tuple(p) for p in x],L=.050,W=.034,r=.0070); store_rest(D.K) if 'rest' not in D.K.data.attributes else None; outline(D.K,.0018)
# ------------------------------------------------------------------ Ungeheuer
class Monster:
    """Kopf frei beweglich, der Hals folgt als Bogen bis zum Boden"""
    N=44
    def __init__(s,k=1.75):
        import world; alt=world.toon; world.toon=lambda *a,**q: alt(*a,**{**q,'spec':min(q.get('spec',0),.16)}); s.k=k; l=s.l=world.leviathan(); world.toon=alt; [outline(l[q],.04/k*1.6) for q in('skull','jaw','neck')]; n=l['neck']; s.nk=n; s.hp=l['head']; s.jaw=l['jaw']; n.parent=None; s.hp.parent=None; n.matrix_world=Matrix.Identity(4)
        P=[]
        for i in range(s.N+1): t=i/s.N; P.append(Vector((5.0*math.sin(t*3.4)*t,1.4+10*math.sin(t*2.2)+8*t*t,0.6-27*t+3.5*math.sin(t*3.1))))
        s.P0=np.array(P); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(s.P0,axis=0),axis=1))]; s.len0=d[-1]; s.u0=d/d[-1]; s.F0=s.rahmen(s.P0,np.array((0,1.,0)))
        co=np.zeros(len(n.data.vertices)*3); n.data.vertices.foreach_get('co',co); co=co.reshape(-1,3); s.i=np.empty(len(co),int); m=(s.N+1)*20; s.i[:m]=np.arange(m)//20; s.i[m:]=np.argmin(((co[m:,None]-s.P0[None])**2).sum(2),1); s.off=np.einsum('nij,nj->ni',s.F0[s.i].transpose(0,2,1),co-s.P0[s.i])
    def rahmen(s,P,b0):
        T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; F=[]; b=b0-T[0]*(b0@T[0]); b/=np.linalg.norm(b)
        for t in T: b=b-t*(b@t); b/=np.linalg.norm(b); F.append(np.stack([np.cross(b,t),b,t],1))
        return np.array(F)
    def stelle(s,H,R=(0,0,0),jaw=5.,B=(3,34,-14),zug=(16,22),kopf_ab=None):
        k=s.k; Q=(Matrix.Rotation(math.radians(R[2]),4,'Z')@Matrix.Rotation(math.radians(R[0]),4,'X')@Matrix.Rotation(math.radians(R[1]),4,'Y')); M=T_(*H)@Q@Matrix.Scale(k,4); s.M=M; s.hp.matrix_world=M if kopf_ab is None else kopf_ab; o=max(0,(jaw-4)/27); s.jaw.rotation_euler=(math.radians(jaw),0,0); s.jaw.location=(0,.2*o,-.35*o)
        a=np.array(M@Vector(s.P0[0])); hinten=np.array((Q@Vector((0,1,-.10))).normalized()); B=np.array(B,float); p1=a+hinten*zug[0]; p2=B+np.array((0,0,zug[1])); t=np.linspace(0,1,160)[:,None]; C=a*(1-t)**3+p1*3*t*(1-t)**2+p2*3*t*t*(1-t)+B*t**3; d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; P=np.stack([np.interp(s.u0*d[-1],d,C[:,j]) for j in range(3)],1); s.C=P
        F=s.rahmen(P,np.array(Q@Vector((0,0,1)))*1.0 if 0 else np.array((Q.to_3x3()@Vector(s.F0[0][:,1])))); co=P[s.i]+np.einsum('nij,nj->ni',F[s.i],s.off)*k; s.nk.data.vertices.foreach_set('co',co.astype(np.float32).ravel()); s.nk.data.update(); bpy.context.view_layer.update()
    def zahn_tief(s,jaw):
        """Maul zu: die unteren Zaehne stecken im Oberkiefer und kommen nicht oben aus der Schnauze heraus. -> Zahl der gekuerzten Punkte"""
        me=s.jaw.data
        if not hasattr(s,'zi'):
            k=[i for i,m in enumerate(me.materials) if m and m.name.startswith('LevZahn')]; s.zi=np.array(sorted({v for q in me.polygons if q.material_index in k for v in q.vertices})); c=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',c); s.zc=c.reshape(-1,3).copy()
        o=max(0,(jaw-4)/27); a=math.radians(jaw); C=s.zc[s.zi]; y=C[:,1]*math.cos(a)-C[:,2]*math.sin(a)+.2*o; z=C[:,1]*math.sin(a)+C[:,2]*math.cos(a)-.35*o
        lim=np.interp(y,(-8.2,-7.7,-6.6,-5.0,-3.4,-2.0,-.6,1.0,2.6),(.55,.75,1.0,1.35,1.7,1.9,1.7,1.3,.6))-.06; ex=np.maximum(0,z-lim); n=int((ex>.02).sum())
        if n or getattr(s,'zv',0): X=s.zc.copy(); X[s.zi,2]-=ex*.86; me.vertices.foreach_set('co',X.ravel()); me.update()
        s.zv=n; return n
    def pkt(s,x,y,z): return s.M@Vector((x,y,z))
    def oben(s,x,y):
        """Hoehe der Schaedeldecke im Kopfraum"""
        up=[(-8.2,0.55,0.5,0.35),(-7.7,0.75,1.25,0.75),(-6.6,1.0,1.75,1.05),(-5.0,1.35,2.1,1.35),(-3.4,1.7,2.55,1.75),(-2.0,1.9,3.0,2.25),(-0.6,1.7,3.05,2.35),(1.0,1.3,2.8,2.2),(2.6,0.6,2.5,2.1)]; Y=[u[0] for u in up]; cz,rx,rt=[np.interp(y,Y,[u[j] for u in up]) for j in(1,2,3)]; c=min(1,(abs(x)/rx)**1.25); return cz+rt*(1-c*c)**.45
    def glut(s,g):
        for n in('LevAuge',): bpy.data.materials[n].node_tree.nodes['Glut'].outputs[0].default_value=g
# ------------------------------------------------------------------ Effekte (Netze einmal bauen, je Bild nur Punkte setzen)
def netz(o,V): o.data.vertices.foreach_set('co',np.asarray(V,np.float32).ravel()); o.data.update()
def weg(o,ja): o.hide_render=o.hide_viewport=ja
class Spur:
    """Hiebspur aus der wirklichen Bewegung der Klinge"""
    def __init__(s,name,farben=SONNEF,n=40,lagen=(1.,.62,.28),zacken=.16,ende=1.1):
        s.n,s.lagen,s.z,s.e=n,lagen,zacken,ende; s.O=[]
        for j,(c,st) in enumerate(farben): o=mesh_ob(f'{name}{j}',[(0,0,-90)]*(2*n),[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',c,st)); s.O.append(o)
    def setze(s,pk,blick,amt=1.,hub=.012,t=0.):
        n=s.n; pk=pk[:n]+[pk[-1]]*(n-len(pk))
        for j,o in enumerate(s.O):
            V_=[]
            for i,(a,b) in enumerate(pk): u=i/(n-1); w=amt*s.lagen[j]*(1-u)**s.e*(1+s.z*math.sin(u*46+j-t*30)*(u>.04)); a,b=Vector(a),Vector(b); off=(Vector(blick)-a).normalized()*hub*j; V_+=[tuple(a+off),tuple(a.lerp(b,w)+off)]
            netz(o,V_)
    def aus(s): [netz(o,[(0,0,-90)]*(2*s.n)) for o in s.O]
class Schweif:
    """Komet/Strahl mit zwei Raendern entlang einer Mittellinie"""
    def __init__(s,name,farben=SONNEF,n=90,lagen=(1.,.66,.34)):
        s.n,s.lagen=n,lagen; s.O=[]
        for j,(c,st) in enumerate(farben): o=mesh_ob(f'{name}{j}',[(0,0,-90)]*(2*n),[(i*2,i*2+1,i*2+3,i*2+2) for i in range(n-1)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',c,st)); s.O.append(o)
    def setze(s,K,r,blick,t=0.,zacken=.22,hub=.02,wel=(31,47),lauf=20.,form=lambda u:(1-u)**.8):
        K=np.array([tuple(p) for p in K]); q=np.linspace(0,1,s.n); K=np.stack([np.interp(q,np.linspace(0,1,len(K)),K[:,j]) for j in range(3)],1); T=np.gradient(K,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; S=K-np.array(tuple(blick)); S/=np.linalg.norm(S,axis=1)[:,None]; Q=np.cross(T,S); Q/=np.linalg.norm(Q,axis=1)[:,None]+1e-9; f_=np.array([form(u) for u in q])
        for j,o in enumerate(s.O):
            w=[r*s.lagen[j]*f_*(1+zacken*(2*np.abs(np.sin(q*k_+ph-t*lauf))**2.5-.5)*np.minimum(1,q*6)) for k_,ph in((wel[0],j),(wel[1],j*2+1))]; V_=np.empty((2*s.n,3)); off=-S*hub*j; V_[0::2]=K+Q*w[0][:,None]+off; V_[1::2]=K-Q*w[1][:,None]+off; netz(o,V_)
    def aus(s): [netz(o,[(0,0,-90)]*(2*s.n)) for o in s.O]
class Sichelwelle:
    """fliegende Mondsichel: dunkler Kern, silberner Rand"""
    def __init__(s,name,farben=MONDF,n=60):
        s.O=[]; a=np.linspace(-1.25,1.25,n)
        k=(1.,.84,.62,0.); A=np.stack([np.sin(a),0*a,np.cos(a)],1); d=(.42*np.cos(a/1.25*np.pi/2)**.8+.002); I=A*(1-d)[:,None]; m=(A+I)/2
        for j,(c,st) in enumerate(farben[::-1]):   # aussen Licht, innen dunkel; die Baender liegen nebeneinander, nicht uebereinander
            V_=[tuple(m[i]+(R[i]-m[i])*q) for R in (A,I) for i in range(n) for q in (k[j],k[j+1])]; o=mesh_ob(f'{name}{j}',V_,[(g+i*2,g+i*2+1,g+i*2+3,g+i*2+2) for g in (0,2*n) for i in range(n-1)]); o.data.materials.append(leuchtstoff(f'{name}_{j}',c,st)); s.O.append(o)
    def setze(s,M):
        for o in s.O: weg(o,False); o.matrix_world=M
    def aus(s): [weg(o,True) for o in s.O]
FEUERB=(('#f0560c',1.0),('#ff8f1c',1.35),('#ffe07a',1.7))   # Feuerbaelle: Sonnenglut, kein reines Rot
def ball_stoff(name,farben,id_=.02,rauch=('#4a2234','#1c1024')):
    """Feuerball/Rauchball: harte Farbringe nach Blickwinkel"""
    m=mat_new(name); n=NT(m.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.5}).outputs['Facing']; g=n.add('ShaderNodeNewGeometry'); nz=n.add('ShaderNodeTexNoise',i={'Vector':g.outputs['Position'],'Scale':1.1,'Detail':2.0}).outputs[0]; f=n.math('ADD',lw,n.math('MULTIPLY',n.math('SUBTRACT',nz,.5),.55)); ph=n.add('ShaderNodeSeparateColor',i={0:n.add('ShaderNodeObjectInfo').outputs['Color']}).outputs[0]; f=n.math('ADD',f,ph); c=hexc(farben[2][0]); c=n.mix(n.step(f,.30,.33,0,1),c,hexc(farben[1][0])); c=n.mix(n.step(f,.62,.65,0,1),c,hexc(farben[0][0])); c=n.mix(n.step(f,.98,1.01,0,1),c,hexc(rauch[0])); c=n.mix(n.step(f,1.36,1.39,0,1),c,hexc(rauch[1])); em=n.add('ShaderNodeEmission',i={'Color':c,'Strength':farben[1][1]}); n.add('ShaderNodeOutputMaterial',i={0:em.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=id_; return m
class Baelle:
    """n Baelle, je Bild (Ort, Groesse) gesetzt"""
    def __init__(s,name,mat,n,seed=1,grob=.35,kontur=0.):
        s.O=[]; ms=[]
        for i in range(4):
            bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1.)
            for v in bm.verts: v.co*=1+grob*noise.noise(v.co*1.9+Vector((i*9.1,seed,0)))
            me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat); me.shade_smooth(); ms.append(me)
        rs=random.Random(seed)
        for i in range(n): o=bpy.data.objects.new(name,ms[i%4]); bpy.context.scene.collection.objects.link(o); o.rotation_euler=[rs.random()*6 for _ in range(3)]; s.O.append(o); weg(o,True); outline(o,kontur) if kontur else 0
    def setze(s,L_):
        for i,o in enumerate(s.O):
            if i<len(L_) and L_[i][1]>.01: weg(o,False); o.location=L_[i][0]; o.scale=(L_[i][1],)*3; o.color=(L_[i][2] if len(L_[i])>2 else 0.,0,0,1)
            else: weg(o,True)
class Explosion:
    """Ausbruch: Baelle fliegen auseinander, wachsen schnell und schrumpfen weg"""
    def __init__(s,name,mat,n,seed,tempo=(4,11),groesse=(.5,1.3),richt=(0,0,.6),streu=1.,dauer=(.5,1.1),g=-3.):
        rs=random.Random(seed); s.B=Baelle(name,mat,n,seed); s.d=[]; s.g=g
        for i in range(n):
            v=Vector((rs.gauss(0,1),rs.gauss(0,1),rs.gauss(0,1))).normalized()*streu+Vector(richt); s.d.append((v*(tempo[0]+(tempo[1]-tempo[0])*rs.random()**1.7),rs.uniform(*groesse),rs.uniform(*dauer),rs.uniform(0,.12)))
    def setze(s,p,t,k=1.):
        o=[]
        for v,r,d,w in s.d:
            u=(t-w)/d
            if t<w or u>=1: o.append((p,0)); continue
            x=(1-math.exp(-3.6*(t-w)))/3.6*1.9; o.append((Vector(p)+v*x*k+Vector((0,0,s.g*(t-w)**2*.5*k)),r*k*min(1,(t-w)/.09)**.5*(.72+.55*u)*min(1,(1-u)/.38)**.8,1.25*u**.8))
        s.B.setze(o)
    def aus(s): s.B.setze([])
class Truemmer:
    def __init__(s,name,n,seed,mat=None,groesse=(.12,.6)):
        s.rs=random.Random(seed); m=mat or toon('Truemmer','#565361','#282740','#0f1020',brush=.25,brush_scale=2,rim=.6,line_id=.12); s.B=Baelle(name,m,n,seed,.75,.014); s.d=[]
        for i in range(n): a=s.rs.uniform(0,6.283); s.d.append((a,s.rs.uniform(.3,1),s.rs.uniform(.6,1.4),s.rs.uniform(*groesse),[s.rs.uniform(-6,6) for _ in range(3)],s.rs.uniform(0,.35)))
    def setze(s,p,t,weit=9.,hoch=13.,radius=3.,g=-16.):
        L_=[]
        for i,(a,r,h,gr,sp,w) in enumerate(s.d):
            u=t-w
            if u<0: L_.append((p,0)); continue
            q=Vector(p)+Vector((math.cos(a),math.sin(a),0))*(radius*r+weit*r*u)+Vector((0,0,hoch*h*u+.5*g*u*u)); L_.append((q,gr if q.z>-1 else 0)); s.B.O[i].rotation_euler=[x*u for x in sp]
        s.B.setze(L_)
class Funken:
    """Strahlenkranz aus spitzen Lichtsplittern"""
    def __init__(s,name,farbe='#ffe07a',st=1.7,n=26,seed=3):
        rs=random.Random(seed); s.n=n; s.d=[(Vector((rs.gauss(0,1),rs.gauss(0,1),rs.gauss(0,1))).normalized(),rs.uniform(.5,1.2),rs.uniform(.5,1.)) for _ in range(n)]; s.o=mesh_ob(name,[(0,0,-90)]*(4*n),[(i*4,i*4+1,i*4+2,i*4+3) for i in range(n)]); s.o.data.materials.append(leuchtstoff(name,farbe,st))
    def setze(s,p,t,blick,weit=4.,dauer=.4,dick=.07):
        V_=[]; p=Vector(p); b=(Vector(blick)-p).normalized()
        for d,v,l in s.d:
            u=t/(dauer*l)
            if u<0 or u>=1: V_+=[(0,0,-90)]*4; continue
            r=weit*v*(1-(1-u)**3); L_=weit*v*.55*(1-u); a=p+d*r; e=p+d*(r+L_); m=a.lerp(e,.35); nah=min(1.,min((m-Vector(blick)).length,(e-Vector(blick)).length)/max(.8*(Vector(blick)-p).length,.1))**1.6; q=d.cross(b).normalized()*dick*(1-u)*weit/4*nah; V_+=[tuple(a),tuple(m+q),tuple(e),tuple(m-q)]
        netz(s.o,V_)
    def aus(s): netz(s.o,[(0,0,-90)]*(4*s.n))
class Ring:
    """flacher Ring (Druckwelle am Boden oder Lichtring)"""
    def __init__(s,name,farbe,st=1.2,n=96): s.n=n; s.o=mesh_ob(name,[(0,0,-90)]*(2*n),[(i*2,i*2+1,(i*2+3)%(2*n),(i*2+2)%(2*n)) for i in range(n)]); s.o.data.materials.append(leuchtstoff(name,farbe,st))
    def setze(s,M,r,b,zack=.0,t=0.):
        V_=[]
        for i in range(s.n): a=2*math.pi*i/s.n; z=1+zack*(abs(math.sin(a*6.5+t*7))**3+.6*abs(math.sin(a*11-t*5))**4); V_+=[tuple(M@Vector((math.cos(a)*r*z,0,math.sin(a)*r*z))),tuple(M@Vector((math.cos(a)*(r-b),0,math.sin(a)*(r-b))))]
        netz(s.o,V_)
    def aus(s): netz(s.o,[(0,0,-90)]*(2*s.n))
def punktlicht(name,farbe,r=1.): li=bpy.data.lights.new(name,'POINT'); li.energy=0; li.color=hexc(farbe)[:3]; li.shadow_soft_size=r; o=bpy.data.objects.new(name,li); bpy.context.scene.collection.objects.link(o); return o
def kamera(loc,tgt,lens,roll=0):
    c=bpy.data.objects.get('Kamera') or cam(loc,tgt,lens); c.location=loc; q=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y'); c.rotation_mode='QUATERNION'; c.rotation_quaternion=q@Quaternion((0,0,1),math.radians(roll)); c.data.lens=lens; bpy.context.scene.camera=c; return c
