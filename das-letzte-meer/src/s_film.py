"""Film „Dieses Schwert findet jeden Moerder. Dann klemmt es“: eine Kamerafahrt auf dem Dorfplatz.  grob|grobl|nah ziel t,t..  test|fein t,t..  render vor|rueck n  plan  reich
Alle Zeiten sind Skriptzeit t; s_warp.json macht spaeter aus echter Sprechdauer die Skriptzeit"""
import sys,os,json,time
from s_figuren import *; from s_ort import *; import s_ort as SO, gesicht as GZ, narben_an as NA; from scene import render_setup,cam_info,quit_
from s_tanz import *
import s_tanz as TZ
X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)); EX=WD+'/exr_s'; os.makedirs(EX,exist_ok=True); RES,SMP=(1080,1920),2
MUNDF=dict(a=(.050,1.0),e=(.026,1.05),i=(.016,1.12),o=(.034,.80),u=(.017,.70),y=(.018,.75)); MUNDF.update({'ä':(.040,1.05),'ö':(.026,.78),'ü':(.015,.72)})
def _mund(wer):
    K=[(-1,0.,1.)]
    for w,a,b,s in TEXT:
        if w!=wer: continue
        g=[(c,1.7 if c in MUNDF else .45 if c==' ' else 3.6 if c in '.?!' else 2.2 if c==',' else .8) for c in s.lower()]; g[-1]=(g[-1][0],.2); S=sum(x for _,x in g); t=a; K.append((a-.05,0.,1.))
        for c,x in g:
            d=(b-a)*x/S
            if c in MUNDF: K.append((t+d*.5,)+MUNDF[c])
            elif c in 'mbp': K.append((t+d*.5,0.,1.))
            elif c in '.,?!': K+=[(t+d*.25,0.,1.),(t+d*.85,0.,1.)]
            elif c!=' ' and c.isalpha(): K.append((t+d*.5,.010,1.))
            t+=d
        K.append((b+.08,0.,1.))
    K.append((999,0.,1.)); return np.array(K)
MU={w:_mund(w) for w in 'HRBM'}
def mund(w,t): z=MU[w]; return tuple(float(sum(np.interp(t+d,z[:,0],z[:,k]) for d in(-.03,0,.03))/3) for k in(1,2))
def lid(t,zeiten,schnell=.23):
    z=0.
    for b in zeiten: u=t-b; z=max(z,0. if u<=0 or u>=schnell else min(1,u/.06) if u<.09 else 1-((u-.09)/(schnell-.09))**.8)
    return z
def blinzeln(t,p,nie=()):
    """unregelmaessig alle 2,5 bis 4,5 s"""
    r=random.Random(p); T=.8+r.random()*2; L_=[]
    while T<DAUER: L_.append(T); T+=2.5+2*r.random()
    return lid(t,[x for x in L_ if not any(a<x<b for a,b in nie)])
# ------------------------------------------------------------- Kamera: (t, Ort, Ziel, Brennweite, Rollen)
K0=((.86,-2.46,1.00),(.20,.55,1.19),25.,0.)
KAM=[(0.,*K0),(.35,(.82,-2.40,1.02),(.18,.6,1.23),25,-.6),(2.0,(.10,-1.80,1.28),(.03,.55,1.46),27,.3),(4.3,(-.02,-1.48,1.18),(.05,.55,1.38),28,-.3),(5.4,(.20,-1.62,1.02),(.24,.5,1.24),26,0),(6.5,(.34,-1.86,.72),(.22,.35,.86),25.5,.5),(7.3,(.36,-1.80,.68),(.20,.3,.84),26,.2),(8.5,(.20,-1.55,.90),(.20,.4,1.05),26,-.2),(9.5,(-.50,-1.25,1.30),(-1.15,1.2,1.52),27,-.8),(10.5,(-.55,-.95,1.36),(-.80,1.5,1.62),27,.3),(11.7,(-.42,-.55,1.42),(-.28,2.0,1.72),27,0),
 (13.2,(.35,-1.95,1.20),(.02,.65,1.42),26,.3),(14.9,(.34,-1.95,1.02),(.0,.6,1.28),27,0),(15.45,(.32,-2.15,.92),(.0,.6,1.38),25,-.5),(15.95,(.32,-2.45,.86),(-.02,.9,1.66),24,.4),(16.6,(.36,-1.95,.95),(-.08,1.4,1.05),25,-.3),(17.6,(.48,-.45,1.15),(-.28,2.3,1.02),29,0),(19.9,(.46,-.18,1.20),(-.32,2.3,1.12),31,.3),(21.3,(.66,-1.55,1.05),(.42,.8,.92),27,0),(22.9,(.58,-1.15,1.02),(.06,.45,.98),29,-.3),(24.1,(.52,-.88,1.01),(.03,.42,1.02),31,0),(25.2,(.36,-1.52,.86),(.04,.4,.86),27,.2),(26.3,(.18,-1.80,.68),(-.42,.4,.66),25.5,-.4),(28.2,(.22,-1.84,.74),(-.34,.4,.80),26,.5),
 (29.5,(-.42,-1.62,1.02),(-.92,.7,1.38),26,-.6),(31.2,(-.02,-1.72,1.06),(-.40,.6,1.14),27.5,.2),(32.6,(.50,-1.02,1.00),(.03,.42,1.00),30,0),(34.3,(.48,-1.45,1.05),(.26,.5,1.10),27,.3),(36.0,(.44,-1.30,1.03),(.34,.5,1.10),28,0),(38.2,(.42,-1.18,1.02),(.22,.45,1.06),29,-.2),(39.3,(.34,-1.05,1.05),(.06,.3,1.10),29,.3),(40.4,(-.08,-.98,1.22),(-.12,.1,1.24),29,0),(41.8,(-.58,-.82,.72),(-.66,.2,.64),28,-.8),(43.1,(-.94,-.70,.30),(-1.00,.33,.17),27,0),(44.4,(-1.02,-.90,1.15),(-1.12,.75,1.52),29,.3),(45.9,(-.10,-1.30,1.36),(.36,.6,1.50),28,-.3),(46.5,(-.14,-1.25,1.38),(.28,.6,1.50),28,0),(47.3,(-.86,-.86,1.46),(-1.06,.8,1.56),30,.4),(48.0,(-.84,-.90,1.42),(-1.08,.8,1.50),30,0),(49.0,(-.10,-2.20,.92),(-.30,.5,1.02),25,.2),
 (50.3,(.26,-2.78,.82),(.20,.4,1.28),23.5,0),(51.3,(.14,-2.70,.78),(.08,.4,1.36),23.5,.2),(52.3,(-.10,-2.50,.95),(-.34,.4,1.22),24.5,-.3),(53.2,(-.42,-1.55,1.16),(-.78,.8,1.38),27,.3),(55.3,(-.44,-1.38,1.20),(-.76,.8,1.40),28,0),(56.5,(-.38,-1.75,.86),(-.68,.5,.94),26,-.8),(58.5,(-.34,-1.72,.68),(-.68,.5,.72),27,.4),(59.5,(.22,-1.42,1.14),(.46,.7,1.42),28,0),(61.5,(.26,-1.32,1.12),(.44,.8,1.30),28.5,.2),(63.3,(.12,-1.60,1.12),(.26,.7,1.28),27,0),(64.6,(-.14,-1.75,1.06),(-.34,.35,1.18),26.5,-.3),(66.3,(-.05,-2.12,.92),(-.34,.35,1.26),25,.4),(67.3,(.46,-2.44,.94),(.04,.5,1.54),24.5,0),(67.8,(.80,-2.48,.99),(.18,.55,1.30),25,0),(DAUER,*K0)]
_KA=Kurve(KAM); FREI=eval(os.environ.get('FREI','None'))
STOESSE=((0.,1.6),(LAND,1.1),(26.42,.35),(52.62,.8),(56.55,.9),(57.38,.9),(58.25,1.1))
from fahrt import fahrt
def stell_kamera(t):
    k=_KA(t); fo,fz=fahrt('s',t,k[:3],k[3:6]); o=Vector(fo)+Vector((.007*ruhe(t,1),.006*ruhe(t,2),.006*ruhe(t,3))); z=Vector(fz)+Vector((.008*ruhe(t,6),0,.008*ruhe(t,8))); r=k[7]+.25*ruhe(t,5)
    for a,f in STOESSE:
        u=t-a
        if 0<=u<.8: e=f*math.exp(-u*6.5); z.z+=.026*e*math.sin(u*44); z.x+=.016*e*math.sin(u*37+1); r+=.5*e*math.sin(u*31)
    f=k[6]
    if FREI: o,z,f,r=Vector(FREI[:3]),Vector(FREI[3:6]),FREI[6],0
    kamera(o,z,f,r); return o
# ------------------------------------------------------------- Figuren
ZEIGE=dict(index=(4,8,6),middle=(52,68,40),ring=(64,80,46),pinky=(68,84,46))
def F4(a,b=None,c=None,d=None): b=b or a; c=c or b; d=d or c; return np.array((a,b,c,d),float)
LOCKER=F4((20,26,16),(28,34,20),(34,40,24),(38,42,26)); FAUST=F4((62,78,48)); OFFEN=F4((4,6,4),(6,8,5),(8,10,6),(10,12,8)); ZEIG=F4(ZEIGE['index'],ZEIGE['middle'],ZEIGE['ring'],ZEIGE['pinky'])
def mix3(a,b,q): return Vector(a).lerp(Vector(b),q)
def rot3(a,b,q):
    a,b=Vector(a).normalized(),Vector(b).normalized()
    if a.dot(b)<-.995: a=(a+Vector((.05,.03,.04))).normalized()
    return a.slerp(b,q)
SEIT=float(os.environ.get('SEIT','9'))
class Fig:
    def __init__(s,rig,p,S,G): s.rig,s.p,s.S,s.G=rig,p,S,G; b=p.b; L=lambda a,c:(b[a]['h']-b[c]['h']).length; s.LB=L('thigh_l','calf_l')+L('calf_l','foot_l'); s.LA=L('upperarm_l','lowerarm_l')+L('lowerarm_l','hand_l'); s.hx,s.hz,s.hy=abs(b['thigh_l']['h'].x),b['thigh_l']['h'].z,b['thigh_l']['h'].y; s.az=b['foot_l']['h'].z; s.ay=b['foot_l']['h'].y; s.ball=b['ball_l']['h']-b['foot_l']['h']; s.kurz={}; s.aug=0.; s.sw=0.; s.zus=np.zeros(5); s.err={}; s.still=False; s.grenz=np.array((.20,.20,30.,28.,.16)); s.heb=[]
    def stelle(s,ort,yaw,nick=0.): s.M=T_(*ort)@Matrix.Rotation(rad(yaw),4,'Z')@Matrix.Rotation(rad(nick),4,'X')@Matrix.Scale(s.S,4); s.rig.matrix_world=s.M; s.Mi=s.M.inverted(); s.R=s.M.to_3x3().normalized(); s.Ri=s.R.transposed()
    def w(s,n): return s.M@s.p.P[n]
    def haut(s,n,x): return s.M@(s.p.P[n]+s.p.D[n]@(Vector(x)-s.p.b[n]['h']))
    def auge(s): return s.M@(s.p.P['head']+s.p.D['head']@Vector((0,-.12,.11)))
    def gang(s,t,hock=0.,vor=0.,dreh=0.,seit=0.,sitz=0.,pel=0.,verl=(0,0,0),fuss=None):
        """Koerper auf die Fuesse stellen. hock: tiefer (Koerpermass), vor: Beugung nach vorn (Grad), fuss: eigene Ziele {q:(ort,pol,neig,dreh)} im Koerpermass"""
        zx,zy,zv,zd,zh=s.zus; vor+=zv; dreh+=zd; hock+=zh; verl=(verl[0]+zx,verl[1]+zy,verl[2]); p=s.p; p.reset(); x,y,yaw=s.G.wurzel(t); Fs={q:s.G.fuss(q,t) for q in 'lr'}; a=rad(yaw); dr=.014; A={}
        for q,k in(('l',1),('r',-1)):
            fx,fy,fw,hub,ng,fl=Fs[q]; hub+=sum(h_*an_aus(t,a_-.06,a_,b_,b_+.06) for q_,a_,b_,h_ in s.heb if q_==q); b=rad(fw); R=Matrix.Rotation(b,3,'Z'); bz=Vector((fx,fy,0))+R@Vector((0,(s.ay+s.ball.y)*s.S,(s.az+s.ball.z)*s.S+hub)); an=bz-R@(Matrix.Rotation(rad(ng),3,'X')@(s.ball*s.S)); A[q]=(an,ng,fw); hp=Vector((x+k*s.hx*s.S*math.cos(a)-s.hy*s.S*math.sin(a),y+k*s.hx*s.S*math.sin(a)+s.hy*s.S*math.cos(a),0)); d=math.hypot(an.x-hp.x,an.y-hp.y); H=math.sqrt(max(.01,(s.LB*.988)**2-(d/s.S)**2))+an.z/s.S; dr=max(dr,s.hz-H)
        s.stelle((x+verl[0],y+verl[1],-(dr+hock)*s.S+verl[2]),yaw); s.sw=((Fs['l'][0]-Fs['r'][0])*math.sin(a)-(Fs['l'][1]-Fs['r'][1])*math.cos(a))/(.55*s.S)
        p.rot('pelvis',X,pel+vor*.25); p.rot('pelvis',Z,-6*s.sw); p.rot('spine_01',X,vor*.28); p.rot('spine_02',X,vor*.28); p.rot('spine_03',X,vor*.19); p.rot('spine_01',Z,dreh*.3+5*s.sw); p.rot('spine_02',Z,dreh*.4+4*s.sw); p.rot('spine_03',Z,dreh*.3); p.rot('spine_01',Y,seit*.5); p.rot('spine_02',Y,seit*.5)
        for q,k in(('l',1),('r',-1)):
            an,ng,fw=A[q]
            if fuss and q in fuss and fuss[q][4]>0: o,pol,n2,w2,g=fuss[q]; o=s.Mi@an*(1-g)+Vector(o)*g; p.foot(q,o,Vector((k*.25,-1,0)).lerp(Vector(pol),g),ng*(1-g)+n2*g,(fw-yaw)*(1-g)+w2*g)
            else: p.foot(q,s.Mi@an,V(k*(.22+.5*hock),-1,0),ng,fw-yaw)
        return s
    def atmen(s,t,ph=0.,st_=1.):
        a=math.sin(t*1.75+ph)*st_; s.p.rot('spine_02',X,-.9*a); s.p.rot('spine_03',X,-.8*a)
        for q,k in(('l',1),('r',-1)): s.p.rot('clavicle_'+q,Y,k*(-1.5*a))
    def kopf(s,ziel,an=1.,neig=0.,mg=72,mn=42,hals=.35,nick=0.):
        p=s.p; d=s.Mi@Vector(ziel)-(p.P['head']+p.D['head']@Vector((0,-.05,.11))); B=p.D[p.b['neck_01']['par']].transposed()@d; y=max(-mg,min(mg,math.degrees(math.atan2(B.x,-B.y)))); s_y=y; y*=an; n=max(-mn,min(mn,math.degrees(math.atan2(-B.z,math.hypot(B.x,B.y)))))*(.5+.5*an)+nick; s.aug=s_y-y
        for b,f in(('neck_01',hals),('head',1-hals)): p.own[b]=Matrix.Rotation(rad(y*f),3,'Z')@Matrix.Rotation(rad(n*f),3,'X')@Matrix.Rotation(rad(neig*f),3,'Y'); p.upd(b)
    # ---- Armzustaende: (Ort Griffmitte, Daumenachse, Fingerrichtung, Ellbogen, Finger, Daumen) in der Welt
    def sch(s,q): return s.M@s.p.P['upperarm_'+q]
    def lose(s,q,vor=0.,raus=.12,finger=LOCKER):
        k=1 if q=='l' else -1; sw=-s.sw*k*.34+vor; d=s.R@Vector((k*raus,-.10-sw,-1)).normalized(); f=s.R@Vector((-k*.10,-.16-sw*1.2,-1)).normalized(); return (s.sch(q)+d*(s.LA*.972+.075)*s.S,s.R@Vector((k*.15,-1,.10)),f,s.R@Vector((k*.55,1,-.2)),finger,(14,16,14))
    def griff(s,q,t,along,innen=.35,tief=-.10,um=False):
        """haelt den Griff der Mondklinge; along: Abstand von der Griffmitte Richtung Knauf"""
        k=1 if q=='l' else -1; M=klinge_M(t); up=-(M.to_3x3()@Z); o=M.translation+up*along; d=(o-s.sch(q)); d-=up*d.dot(up); f=(d.normalized()+s.R@Vector((-k*innen,0,0))+up*tief).normalized(); return (o,-up if um else up,f,s.R@Vector((k*.75,.45,-.8 if not um else .1)),FAUST,(24,30,34))
    def zeigt(s,q,ziel,lang=.95,auf=None):
        d=(Vector(ziel)-s.sch(q)).normalized(); k=1 if q=='l' else -1; up=Vector(auf) if auf else Z; return (s.sch(q)+d*(s.LA*lang+.080)*s.S,up,d,s.R@Vector((k*.5,.5,-1)),ZEIG,(52,46,38))
    def punkt(s,q,ort,achse,fing,finger=OFFEN,dau=(6,8,8),pol=None,welt=False):
        """Hand an einer Stelle im Koerpermass"""
        k=1 if q=='l' else -1; return (Vector(ort) if welt else s.M@Vector(ort),(Vector(achse) if welt else s.R@Vector(achse)),(Vector(fing) if welt else s.R@Vector(fing)),s.R@Vector(pol or (k*.8,.4,-.9)),finger,dau)
    def arm(s,q,t,K):
        """K: [(Zeit, Zustandsfunktion)]; weich von einem zum naechsten"""
        i=max([j for j,h in enumerate(K) if h[0]<=t] or [0]); j=min(i+1,len(K)-1); u=th(t,K[i][0],K[j][0]) if j>i else 0.; A=K[i][1]()
        if u>0 and K[j][1] is not K[i][1]: B=K[j][1](); A=(mix3(A[0],B[0],u),rot3(A[1],B[1],u),rot3(A[2],B[2],u),mix3(A[3],B[3],u),A[4]*(1-u)+B[4]*u,tuple(a*(1-u)+b*u for a,b in zip(A[5],B[5])))
        o,ac,fi,po,an,da=A; p=s.p; a_,c_,f_,l_=s.Mi@o,s.Ri@ac,s.Ri@fi,s.Ri@po; e=dict(zip(('index','middle','ring','pinky'),[tuple(r) for r in an])); n=('upperarm_'+q,'lowerarm_'+q); w=p.wrist_for(q,a_,c_,f_); v=w-p.P[n[0]]; d=v.length; li,mi=s.LA*.982,s.LA*.36; we=lambda x_: .5*(x_+math.sqrt(x_*x_+.0004)); s.err[q]=np.array(v)*((we(d-li)-we(mi-d))/d); p.ik(*n,w,l_); p.hand(q,c_,f_); p.curl(q,(60,75,45),da,each=e); s.kurz[q]=(p.P['hand_'+q]-w).length*s.S
    def fertig(s):
        if not s.still: s.p.apply(); s.rig.matrix_world=s.M
    def loese(s,fn,t,runden=6):
        """Kommen die Haende nicht hin, geht der ganze Koerper mit: verschieben, beugen, drehen, tiefer. Weich geregelt, darum ohne Spruenge"""
        E=lambda: np.concatenate([s.err.get(q,np.zeros(3)) for q in 'lr']); s.still=True; z=np.zeros(5); s.zus=z; fn(t); e=E()
        if np.abs(e).max()>.004:
            h=np.array((.01,.01,1.,1.,.01)); G=s.grenz; lg=.0011; K_=lambda e_,u_: float(e_@e_+lg*u_@u_)
            for _ in range(runden):
                J=np.zeros((6,5))
                for k in range(5): z2=z.copy(); z2[k]+=h[k]; s.zus=z2; fn(t); J[:,k]=(E()-e)/h[k]*G[k]
                u=z/G; du=-np.linalg.solve(J.T@J+lg*np.eye(5),J.T@e+lg*u); alt=K_(e,u); ok=False
                for w in(1.,.5,.22,.08):
                    u2=np.clip(u+du*w,-1.,1.); u2[4]=max(0.,u2[4]); s.zus=u2*G; fn(t); e2=E()
                    if K_(e2,u2)<alt: ok=True; break
                if not ok: break
                z=u2*G; e=e2
                if alt-K_(e,u2)<1e-6: break
        s.still=False; s.zus=z; fn(t)
def KNIE(k): return V(k*.16,.46,.13)
SITZ=V(-.34,2.42,0)
from gesicht import AUGE as Z_AUGE
class Film:
    def __init__(s,welt=True):
        t0=time.time(); H=held_arena(); s.held=H; O=bpy.data.objects; s.H=Fig(H.h.rig,H.p,1.,GH); m=richter(); s.r=m; s.R=Fig(m.rig,m.p,m.mass,GR); m=baecker(); s.b=m; s.geist=geisterhand(m); s.B=Fig(m.rig,m.p,m.mass,GB); m=lia(); s.m=m; s.M=Fig(m.rig,m.p,m.mass,GM); s.tot=Toter((1.55,.30,0),24); duenner(s.r,'Richter_Hose',.80); print('FIGUREN',round(time.time()-t0),flush=True)
        s.O=bauen() if welt else dict(leute=[],boden=None); s.licht(); D=H.D; D.teil['l'].matrix_world=sonne_M(); D.teil['r'].matrix_world=klinge_M(0); bpy.context.view_layer.update(); f=D.focus('l'); D.kern(V(f.x,f.y,max(f.z,.20)),1.); D.glutlicht(); s.zg=[(g.node_tree.nodes['ZO'],g.node_tree.nodes['ZU']) for g in D.glut]
        s.R.heb=[('r',T_AUF,T_AB,.020)]; s.kt=Kettenteil(D.T.st); s.sand=Sand(); s.gh=Geister(s.geist,s); festigen(('SLeute','SGeistH','SHuette','SStand','SBrote','SGlaeser','SMehl','SFass','SKiste','SRippen','SBrunnen','SFels','SBoden','STot'),{'SLeuteKopf':.16,'SLeuteHaar':.45}); print('GEBAUT',round(time.time()-t0),flush=True)
    def licht(s):
        O=bpy.data.objects; setup(RES,2,'#6f6390',.50); wn=[o for o in O if o.type=='MESH' and (o.name.startswith(('SRippen','SWimpel','SBanner','SLeinen','SHuette','SDach','SStand')))]; fg=[o for o in O if o.type=='MESH' and (o.parent in(s.held.h.rig,s.r.rig,s.b.rig,s.m.rig) or o.name.startswith(('Lia_','Richter_','Baecker_')))]
        ge=[o for o in fg if o.name in('Kopf','Auge_l','Auge_r') or o.name.endswith(('_Kopf','_Auge_l','_Auge_r'))]; hr=[o for o in fg if 'Haar' in o.name or 'Bart' in o.name or 'Muetze' in o.name]
        L1=sun((56,0,36),2.9,'#ffd9a2',name='SonneWelt'); L1.light_linking.receiver_collection=_gr('SOhneFig',fg,'EXCLUDE'); L2=sun((56,0,36),2.8,'#ffe2b6',name='SonneFig'); L2.light_linking.receiver_collection=_gr('SNurFig',[o for o in fg if o not in ge],'INCLUDE'); L2.light_linking.blocker_collection=_gr('SOhneRippen',wn,'EXCLUDE')
        L3=sun((62,0,24),2.5,'#ffe8cc',name='SonneGesicht'); L3.light_linking.receiver_collection=_gr('SNurGesicht',ge,'INCLUDE'); L3.light_linking.blocker_collection=_gr('SOhneHaar',wn+hr,'EXCLUDE'); L4=sun((-62,0,-24),2.2,'#ffc890',name='Kante'); L4.data.use_shadow=False; L1.data.shadow_maximum_resolution=.004; L2.data.shadow_maximum_resolution=.0016; L3.data.shadow_maximum_resolution=.0012
        l=bpy.data.objects.new('GeisterLicht',bpy.data.lights.new('GeisterLicht','POINT')); bpy.context.scene.collection.objects.link(l); l.data.color=hexc('#4ff0dc')[:3]; l.data.energy=0; l.data.shadow_soft_size=.2; l.data.use_shadow=False; s.gl=l; l.light_linking.receiver_collection=_gr('SGeistLicht',[o for o in O if o.type=='MESH' and not o.name.startswith(('Lia_','Baecker_','SLeute','SHuette','SStand','SBanner','SRippen','SWimpel'))],'INCLUDE')
        if 'SBoden' in O: O['SBoden'].visible_shadow=False
    # ---------------------------------------------------------------- Koerper
    def held_(s,t): s.H.loese(s._held_,t)
    def _held_(s,t):
        m=s.H; p=m.p; sl=(1-th(t,.35,1.5))*th(t,-.07,.16); hoch=an_aus(t,66.5,67.5,67.80,67.99); kn=an_aus(t,35.0,35.8,43.7,44.8); zit=an_aus(t,64.5,65.0,66.3,66.7); tief=.30*sl*(t<2)+.30*th(t,67.93,68.16)*(t>60)
        ramm=(sl if t<2 else th(t,67.93,68.16)); vor=26*ramm-10*hoch+20*an_aus(t,64.1,64.7,65.6,66.5)-5*an_aus(t,65.8,66.3,66.6,67.0); fz={}
        if kn>0: fz={'l':((.13,-.34,m.az+.0),(.15,-1,.2),0,4,kn),'r':((-.13,.40,.16),(-.12,-1,-.55),-64,-4,kn)}
        fz={q:((v[0][0],v[0][1],v[0][2]+.47*kn),)+v[1:] for q,v in fz.items()}
        m.gang(t,hock=tief+.47*kn+.05*zit+.26*an_aus(t,63.5,64.1,64.9,65.8),vor=vor+8*kn+3*an_aus(t,2.6,3.3,4.2,4.7),dreh=-12*an_aus(t,5.3,6.2,8.2,9.0)+14*an_aus(t,45.7,46.3,47.6,48.6),fuss=fz); m.atmen(t,0.,1+.8*zit)
        rund_=Vector((-1.6+3.0*th(t,.5,1.9),-1.6,1.35)); z=Vector((.1,-2.2,1.2)); z=mix3(z,rund_,an_aus(t,.3,.6,2.0,2.6)); z=mix3(z,Vector((.0,-.05,1.05)),an_aus(t,2.8,3.3,3.6,4.1)*.8); bl=Vector((0,.0,.55)); z=mix3(z,bl,an_aus(t,6.3,6.8,7.6,8.1)); J=s.R.auge() if hasattr(s.R,'M') else Vector((-1.1,1,1.6)); z=mix3(z,J,an_aus(t,9.5,9.9,10.8,11.3)); z=mix3(z,Vector((-.2,1.9,1.8)),an_aus(t,10.8,11.3,12.4,13.0)); z=mix3(z,Vector((0,.5,1.4)),an_aus(t,12.6,13.3,15.4,15.6)); z=mix3(z,Vector((0,.1,2.3)),an_aus(t,15.45,15.65,16.0,16.3)); z=mix3(z,Vector((-.3,2.2,1.)),an_aus(t,16.2,16.6,20.2,20.8)); K=s.M.auge() if hasattr(s.M,'M') else Vector((0,.4,1.)); z=mix3(z,K,an_aus(t,20.3,21.,28.8,29.3)); z=mix3(z,J,an_aus(t,29.,29.5,32.0,32.4)); z=mix3(z,K,an_aus(t,32.1,32.6,39.8,40.5)); ke=Vector((-.5,.18,.85)).lerp(Vector((FUSS[0],FUSS[1],.1)),th(t,40.8,42.6)); z=mix3(z,ke,an_aus(t,39.9,40.6,43.6,44.6)); z=mix3(z,J,an_aus(t,43.8,44.6,49.4,49.8)); z=mix3(z,K+V(0,0,.25),an_aus(t,49.4,49.9,53.0,53.5)); z=mix3(z,J,an_aus(t,53.0,53.5,60.4,61.0)); z=mix3(z,K,an_aus(t,60.9,61.4,63.2,63.8)); z=mix3(z,Vector((-.66,.2,.75)),an_aus(t,63.3,63.9,64.6,65.1)); z=mix3(z,Vector((-1.4,-1.2,1.1)),.8*an_aus(t,64.7,65.3,66.4,67.0))
        m.kopf(z,an=.72,neig=3*ruhe(t,31)*.6+5*an_aus(t,35.8,36.4,39.,40)); kl=m.griff
        uG=lambda q,a: (lambda: m.griff(q,t,a)); lo=lambda q,v=0.: (lambda: m.lose(q,v)); deut=lambda: m.punkt('r',(-.40,-.44-.05*math.sin(t*2.1),1.13+.02*math.sin(t*1.7)),(-.2,-.1,1),(-.55,-.8,.25),OFFEN,(8,10,10),(-.6,.5,-1)); weit=lambda: m.punkt('r',(-.52,-.34,1.24),(-.1,.5,1),(-.85,-.5,.2),OFFEN,(8,10,10),(-.6,.5,-1))
        gL,gR=uG('l',.13),uG('r',-.03); lL,lR=lo('l'),lo('r'); gu=lambda: m.lose('r',.02,.10,F4((34,44,26))); gul=lambda: m.lose('l',.02,.10,F4((34,44,26)))
        knieh=lambda: m.punkt('l',(.145,-.40,1.13),(-.3,.2,.5),(.0,-1,-.25),F4((18,26,16)),(10,12,10),(.9,.2,-.3)); sanft=lambda: m.punkt('r',(-.20,-.46,1.26),(-.35,.1,1),(.15,-1,.1),OFFEN,(8,10,10)); fz_=lambda: m.zeigt('l',(FUSS[0],FUSS[1],.06),.93)
        m.arm('r',t,[(0,gR),(4.35,gR),(5.0,lR),(5.35,deut),(6.5,deut),(7.3,weit),(8.5,weit),(9.2,lR),(9.9,gu),(33.5,gu),(34.2,lR),(35.0,lR),(35.8,sanft),(37.4,sanft),(38.4,lR),(63.3,gu),(64.15,lambda: m.griff('r',t,-.02)),(DAUER,gR)])
        m.arm('l',t,[(0,gL),(1.35,gL),(2.1,lL),(2.75,lL),(3.45,uG('l',.20)),(3.6,uG('l',.17)),(4.25,uG('l',.17)),(4.9,lL),(9.9,gul),(34.0,gul),(35.1,lL),(35.9,knieh),(43.5,knieh),(44.5,lL),(45.65,lL),(46.25,fz_),(47.5,fz_),(48.3,lL),(63.3,gul),(64.3,lambda: m.griff('l',t,.14)),(DAUER,gL)]); m.fertig(); s.held.h.M=m.M.copy()
    def richter_(s,t): s.R.loese(s._richter_,t)
    def _richter_(s,t):
        m=s.R; z56=th(t,56.45,56.6); r1,r2,r3=th(t,56.45,56.60),th(t,57.28,57.43),th(t,58.14,58.32); tief=.16*r1+.15*r2+.16*r3; unt=th(t,60.05,60.75); vor=22*r1+12*r2+14*r3-6*unt; tief+=.22*unt; kn=r3; fz=None
        if kn>0: fy=.36*(1-unt)+.03*unt; fh=.62+.22*unt; fz={'l':((.15,fy,fh),(.2,-1,-.9),-62-16*unt,6,kn),'r':((-.15,fy,fh),(-.2,-1,-.9),-62-16*unt,-6,kn)}
        zu=an_aus(t,46.9,47.05,47.4,48.1); ruck=nach(t,56.5,.5)+nach(t,57.3,.5)+nach(t,58.2,.5); m.gang(t,hock=tief,verl=(0,.34*unt,0),vor=vor+5*an_aus(t,29.2,29.6,31.5,32.2)-5*an_aus(t,47.8,48.5,50.5,51.5)-5*zu+4*math.sin(t*21)*.15*an_aus(t,53.5,53.8,55.2,55.5),dreh=26*an_aus(t,9.2,9.7,11.5,12.2)+10*an_aus(t,29.1,29.5,31.6,32.3),fuss=fz); m.atmen(t,1.3,1+1.5*th(t,46.9,47.6))
        ba=Vector((-.25,1.95,2.0)); K=Vector((0,.42,1.0)); hd=s.H.auge(); cam_=Vector((-.3,-3,1.5)); z=Vector((0,.3,1.1)); z=mix3(z,ba,an_aus(t,8.8,9.3,13,14)); z=mix3(z,Vector((0,.2,2.2)),an_aus(t,15.5,15.7,16,16.4)); z=mix3(z,Vector((-.3,2.2,1.1)),an_aus(t,16.3,16.7,20.,21)); z=mix3(z,K,an_aus(t,21,22,25.4,25.7)); z=mix3(z,Vector((FUSS[0]+.1,FUSS[1]-.1,0)),an_aus(t,25.3,25.6,26.1,26.5)*.7); z=mix3(z,K,an_aus(t,26.3,26.8,31.4,32)); z=mix3(z,Vector((1.5,-2.,1.4)),an_aus(t,31.8,32.2,33.4,34)*.7); z=mix3(z,K,an_aus(t,33.5,34.5,45.6,46.0)); z=mix3(z,hd,an_aus(t,45.5,45.9,48.3,48.7)); z=mix3(z,Vector((-1,-.2,.2)),an_aus(t,48.3,48.6,49,49.3)); z=mix3(z,Vector((.2,.0,1.3)),an_aus(t,49.3,49.8,52,52.4)); z=mix3(z,K,an_aus(t,52.4,52.9,53.5,53.8)); z=mix3(z,Vector((1.2*math.sin((t-53.6)*3.4),-2.2,1.4)),an_aus(t,53.6,53.9,55.1,55.5)); z=mix3(z,Vector((-.66,.25,1.05)),an_aus(t,55.2,55.6,56.3,56.6)); auf=an_aus(t,57.0,57.5,59.9,60.7); z=mix3(z,Vector((-.66,-.2,.35)),an_aus(t,56.45,56.6,56.95,57.35)); z=mix3(z,Vector((-.45+.35*math.sin(t*2.3),-2.2,1.9)),auf); z=mix3(z,Vector((-.2,-1.8,.7)),th(t,59.9,60.8)); m.kopf(z,an=.78+.20*auf,mn=42+22*auf,neig=4*an_aus(t,26.5,27,29,29.4)+2*ruhe(t,41),nick=-8*th(t,58.3,59)-10*nach(t,56.55,.6))
        lo=lambda q,v=0.: (lambda: m.lose(q,v)); lL,lR=lo('l'),lo('r'); brust=lambda: m.punkt('r',(-.055,-.185,1.30),(.25,-.1,1),(.95,-.25,.25),F4((16,20,12)),(10,12,10),(-.8,.1,-.9)); zB=lambda: m.zeigt('l',s.B.auge()+V(0,0,-.35) if hasattr(s.B,'M') else ba,.96); zK=lambda: m.zeigt('r',s.M.auge() if hasattr(s.M,'M') else K,.93); un=lambda q: (lambda: m.punkt(q,((.34 if q=='l' else -.34),-.34,1.20+.015*math.sin(t*9)),((.3 if q=='l' else -.3),.5,1),((.25 if q=='l' else -.25),-.25,1),OFFEN,(8,10,10))); g=lambda q,a:(lambda: m.griff(q,t,a)); bo=lambda q:(lambda: m.punkt(q,(-1.03 if q=='r' else -.47,.76,.075),(.2 if q=='r' else -.2,-.3,.3),(0,-1,-.10),F4((30,36,20)),(12,14,12),welt=True)); arg=lambda: m.punkt('r',(-.11,-.21,1.06),(.2,-.3,1),(.9,-.3,-.05),F4((34,46,26)),(16,18,16),(-.8,.2,-.9)); arl=lambda: m.punkt('l',(.10,-.225,1.03),(-.2,-.3,1),(-.9,-.3,-.05),F4((34,46,26)),(16,18,16),(.8,.2,-.9))
        m.arm('l',t,[(0,arl),(9.0,arl),(9.35,zB),(11.6,zB),(12.3,lL),(13.4,arl),(24.9,arl),(25.6,lL),(26.7,arl),(46.0,arl),(47.9,arl),(48.5,un('l')),(50.8,un('l')),(51.8,lL),(55.3,lL),(55.95,g('l',.13)),(60.0,g('l',.13)),(60.55,bo('l')),(DAUER,bo('l'))])
        m.arm('r',t,[(0,arg),(4.6,arg),(5.2,brust),(8.,brust),(8.8,arg),(12.0,arg),(25.0,arg),(25.6,lR),(26.7,arg),(29.05,arg),(29.4,zK),(31.5,zK),(32.3,arg),(47.9,arg),(48.5,un('r')),(50.8,un('r')),(51.8,lR),(53.55,lR),(54.1,brust),(55.1,brust),(55.8,g('r',-.03)),(60.0,g('r',-.03)),(60.55,bo('r')),(DAUER,bo('r'))]); m.fertig()
    def baecker_(s,t): s.B.loese(s._baecker_,t)
    def _baecker_(s,t):
        m=s.B; si=th(t,16.22,16.72); s.b.sitz.value=si; s.b.bueck.value=an_aus(t,11.7,12.15,15.5,16.2); fall=max(0.,min(1.,(t-16.22)/.47))**2; x,y,_=GB.wurzel(t); hz=m.hz; ho=.90*fall; rut=nach(t,16.70,.35)*.03; vor=18*an_aus(t,13.7,14.3,15.3,15.44)+10*an_aus(t,14.9,15.2,15.36,15.46)-16*an_aus(t,15.42,15.6,16.1,16.5)-14*an_aus(t,16.3,16.6,17.0,17.5)+4*si; fz=None
        if fall>0: dv=(float(SITZ.x-x)*si,float(SITZ.y-y)*si,0); fz={'l':((.27,-.83,.90+m.az+.04),(.35,-.3,1),-12,16,si),'r':((-.25,-.80,.90+m.az+.04),(-.35,-.3,1),-10,-16,si)}
        else: dv=(0,0,0)
        m.gang(t,hock=ho-.9*rut+.12*an_aus(t,13.8,14.4,15.34,15.44),vor=vor,pel=-10*si,verl=dv,fuss=fz); m.atmen(t,.7,1.1)
        J=s.R.auge() if hasattr(s.R,'M') else Vector((-1.2,1,1.6)); H_=m.M@Vector((0,-.40,1.25)); z=Vector((0,-2,1.5)); z=mix3(z,J,an_aus(t,9.5,9.8,10.1,10.5)); z=mix3(z,H_,an_aus(t,10.2,10.6,11.7,12.1)); z=mix3(z,Vector((0,0,.9)),an_aus(t,12.2,12.8,15.3,15.45)); z=mix3(z,klinge_M(t).translation,an_aus(t,15.45,15.55,16.6,17.)); z=mix3(z,H_,an_aus(t,17.1,17.5,18.2,18.6)); z=mix3(z,Vector((.5,-1.2,1.3)),an_aus(t,18.3,18.7,20.,20.6)); K=Vector((0,.4,1.0)); z=mix3(z,K,an_aus(t,21,22,29,29.5)); z=mix3(z,J,an_aus(t,29.2,29.6,31.8,32.3)); z=mix3(z,K,an_aus(t,32,32.6,45.5,46)); z=mix3(z,J,an_aus(t,45.8,46.3,49.2,49.6)); z=mix3(z,Vector((.2,0,1.3)),an_aus(t,49.4,49.9,52.6,53)); z=mix3(z,J,th(t,53,53.6)); m.kopf(z,an=.75,neig=3*ruhe(t,51)+5*an_aus(t,17.3,17.8,20,21))
        ze=.5+.5*math.sin(t*7.); lo=lambda q:(lambda: m.lose(q)); lL,lR=lo('l'),lo('r'); hoch=lambda q:(lambda: m.punkt(q,((.20 if q=='l' else -.20),-.34,1.24+.01*math.sin(t*11)),((.9 if q=='l' else -.9),.25,.1),(0,.10,1),OFFEN,(4,6,6),((.9 if q=='l' else -.9),.1,-.7))); zeig_=lambda q:(lambda: m.punkt(q,((.23 if q=='l' else -.23),-.40,1.46+.012*math.sin(t*3)),((.95 if q=='l' else -.95),.1,.1),(0,.06,1),OFFEN,(4,6,6),((.9 if q=='l' else -.9),.1,-.7)))
        reib=lambda q:(lambda: m.punkt(q,((.012 if q=='l' else -.012),-.36+(.03 if q=='l' else -.03)*math.sin(t*16),1.16),(0,.3,1),((-.35 if q=='l' else .35),-1,.2),F4((10,14,8)),(8,8,8))); g=lambda q,a:(lambda: m.griff(q,t,a)); auf=lambda q:(lambda: m.punkt(q,((.42 if q=='l' else -.42),-.25,1.62),((.2 if q=='l' else -.2),.2,1),((.2 if q=='l' else -.2),-.5,1),OFFEN,(6,8,8))); stu=lambda q:(lambda: m.punkt(q,((.50 if q=='l' else -.50),.30,.975),((.3 if q=='l' else -.3),-1,.1),((.5 if q=='l' else -.5),.8,-.15),OFFEN,(10,10,10),((.3 if q=='l' else -.3),1,.3))); kn=lambda q:(lambda: m.punkt(q,((.235 if q=='l' else -.235),-.30,1.27),((-.7 if q=='l' else .7),.1,.5),((-.15 if q=='l' else .15),-1,-.45),F4((22,30,18)),(12,12,12)))
        for q in 'lr': m.arm(q,t,[(0,lo(q)),(9.9,lo(q)),(10.5,hoch(q)),(11.7,hoch(q)),(12.4,lo(q)),(13.25,lo(q)),(13.6,reib(q)),(14.05,reib(q)),(14.5,g(q,.15 if q=='l' else -.03)),(15.58,g(q,.15 if q=='l' else -.03)),(15.80,auf(q)),(16.2,auf(q)),(16.62,stu(q)),(17.1,stu(q)),(17.7,zeig_(q)),(20.0,zeig_(q)),(21.0,kn(q)),(DAUER,kn(q))])
        m.fertig()
    def lia_(s,t): s.M.loese(s._lia_,t)
    def _lia_(s,t):
        m=s.M; kn=1-th(t,20.05,20.95); halb=an_aus(t,20.05,20.5,20.55,20.95); zieh=an_aus(t,25.1,25.6,28.5,29.1); zi2=an_aus(t,38.5,38.9,39.5,40.2); last=.55*an_aus(t,39.8,40.3,47.6,48.4); auf_=an_aus(t,49.2,49.6,51.4,51.8); fz=None; wein=1-th(t,19.2,20.2)
        if kn>0: a_=.512; fz={'l':((.10,.40,.13+a_*1),(.16,-1,-.9),-62,4,kn if kn>.5 or t<20.5 else kn),'r':((-.10,.40,.13+a_),(-.16,-1,-.9),-62,-4,min(1,kn*1.0))}
        sl=.10*an_aus(t,26.5,27.0,28.4,28.9); ne=an_aus(t,25.0,25.6,31.7,32.4); m.gang(t,seit=SEIT*ne,hock=.512*kn+.16*zieh+.10*zi2+.05*last+.03*abs(math.sin(t*4))*(t<19)*0,vor=(24+3*math.sin(t*5.2)*wein)*kn-15*zieh-8*zi2-6*last-6*auf_+6*an_aus(t,52.0,52.3,52.8,53.1),dreh=3*math.sin(t*9)*zi2+5*math.sin(t*6.5)*zieh,fuss=fz,verl=(.09*ne,.06*zieh+.05*zi2+.03*last,0)); m.atmen(t,2.,1+.8*wein)
        if wein>0: m.p.rot('spine_03',X,2.2*wein*max(0,math.sin(t*9.5))*(math.sin(t*1.3)>-.2))
        hd=s.H.auge(); J=Vector((-1.15,.95,1.62)); z=Vector((1.55,.45,.25)); z=mix3(z,Vector((-.4,-1.,1.1)),th(t,20.1,20.8)); z=mix3(z,Vector((.5,-1.2,1.15)),an_aus(t,22.6,23.0,24.2,24.7)); kg=Vector((0,0,.95)); z=mix3(z,kg,an_aus(t,24.3,24.8,28.9,29.3)); z=mix3(z,J,an_aus(t,29.2,29.6,31.9,32.3)); z=mix3(z,Vector((.5,-1.3,1.2)),an_aus(t,31.9,32.3,33.8,34.5)*.7); z=mix3(z,hd,an_aus(t,34.0,34.9,38.3,38.7)); z=mix3(z,kg+V(0,0,.3),an_aus(t,38.4,38.8,39.1,39.5)); z=mix3(z,hd,an_aus(t,39.2,39.7,41.5,42.5)); z=mix3(z,J,an_aus(t,45.4,46.,49.2,49.5)); z=mix3(z,Vector((.9,-.4,1.3)),an_aus(t,49.4,49.8,51.3,51.6)); z=mix3(z,J,an_aus(t,51.4,51.7,56.5,56.7)); z=mix3(z,Vector((-.7,.4,.6)),an_aus(t,56.5,56.8,60.4,60.9)); z=mix3(z,hd,th(t,60.6,61.2)); m.kopf(z,an=.78,neig=5*ruhe(t,61)*.5+7*an_aus(t,61.2,61.8,63.2,64),nick=-6*zieh)
        lo=lambda q:(lambda: m.lose(q)); lL,lR=lo('l'),lo('r'); g=lambda q,a:(lambda: m.griff(q,t,a)); leg=lambda q:(lambda: m.punkt(q,((.12 if q=='l' else -.12),-.24,1.02+.006*math.sin(t*9.5)),((-.5 if q=='l' else .5),.3,.8),((-.1 if q=='l' else .1),-1,-.35),F4((14,18,10)),(8,10,10))); wi=lambda: m.punkt('r',(-.045+.05*math.sin(t*8),-.235,1.575),(.55,.1,.8),(.80,.25,.62),F4((16,22,12)),(8,10,8),(-.9,-.1,-.8)); herz=lambda: m.punkt('r',(.005,-.175,1.385),(.35,-.05,1),(.95,-.15,.28),F4((10,14,8)),(8,10,8),(-.8,0,-.9)); herl=lambda: m.punkt('l',(-.005,-.205,1.350),(-.35,-.05,1),(-.95,-.15,.28),F4((10,14,8)),(8,10,8),(.8,0,-.9)); bal=lambda q:(lambda: m.punkt(q,((.20 if q=='l' else -.20),-.26,1.28),((-.5 if q=='l' else .5),.1,1),((-.5 if q=='l' else .5),-.3,.9),F4((30,40,24)),(16,18,16)))
        gu_=lambda: m.griff('r',t,-.04,um=True); frei=lambda: m.lose('l',.10+.10*math.sin(t*3),.30,F4((14,18,10)))
        m.arm('l',t,[(0,leg('l')),(20.0,leg('l')),(20.7,lL),(24.2,lL),(24.8,g('l',-.03)),(31.9,g('l',-.03)),(32.35,herl),(33.9,herl),(34.6,lL),(38.2,lL),(38.65,g('l',-.03)),(47.9,g('l',-.03)),(48.6,lL),(49.4,lL),(50.2,frei),(51.6,frei),(52.3,lL),(56.45,lL),(56.8,bal('l')),(59.8,bal('l')),(60.8,lL),(DAUER,lL)])
        m.arm('r',t,[(0,leg('r')),(20.0,leg('r')),(20.7,lR),(22.9,lR),(23.25,wi),(23.85,wi),(24.3,lR),(24.95,g('r',-.17)),(31.9,g('r',-.17)),(32.35,herz),(33.9,herz),(34.6,lR),(38.3,lR),(38.75,g('r',-.17)),(47.9,g('r',-.17)),(48.35,lR),(48.85,gu_),(52.75,gu_),(53.3,lR),(56.45,lR),(56.8,bal('r')),(59.8,bal('r')),(60.8,lR),(DAUER,lR)]); m.fertig()
    # ---------------------------------------------------------------- Gesichter
    def _blick(s,f,t,ph): a=max(-.032,min(.032,f.aug*.00082)); return (round(a+.0035*ruhe(t*1.6,ph),3),round(.0025*ruhe(t*1.3,ph+1),3))
    def _mundform(s,b0,br,ecke,zitt=0.,bogen=0.):
        P=np.array([(-.050,.149),(-.026,.1510),(0,.1498),(.026,.1510),(.050,.149)]); P[:,0]*=b0*br; P[[0,-1],1]+=ecke+zitt; P[[1,3],1]+=ecke*.25+bogen*.72; P[2,1]+=bogen; return tuple(map(tuple,P.round(4)))
    def held_gesicht(s,t):
        of,br=mund('H',t); weich=an_aus(t,34.5,35.5,40,41)+.7*th(t,61.2,62)*(1-th(t,67,67.5)); hart=an_aus(t,44.3,45.2,48.5,49.5)+.6*(t<5)+.6*an_aus(t,53.4,54.,59,60); muh=an_aus(t,64.5,65.0,66.5,67.2); zorn=th(t,67.5,67.9)+(1-th(t,.1,1.)); ekel=an_aus(t,58.9,59.3,60.3,61.); zu=blinzeln(t,11,((0,.8),(67,68))); of=max(of,.016*muh*(.6+.4*math.sin(t*6)),.045*min(1,zorn)); w=min(1.,hart+zorn+.8*muh+.5*ekel)
        k=dict(o=round(max(.03,(1-zu)*(.90-.10*w+.06*weich-.18*muh)),2),runter=round(.10+.55*w-.35*weich,2),brauehoch=round(.10+.35*weich-.05*w,2),hoch=round(.40*weich,2),blick=s._blick(s.H,t,21),mundart=dict(P=s._mundform(1.,br,.004*weich-.005*ekel-.002*muh),offen=round(of*.95,3) if of>.004 else 0,rund=.62 if zorn<.3 else .8,zahn=.35+.5*(muh>.3 or zorn>.3))); NA.EXTRA[:]=[]; q=repr(sorted(k.items()))
        if q!=getattr(s,'hg_',None): s.hg_=q; NA.gesicht(s.held.wahl['g'],luecke=False,**k)
    def richter_gesicht(s,t):
        of,br=mund('R',t); grins=.8*an_aus(t,11.8,12.4,15.4,15.8)+1.*an_aus(t,26.3,26.9,29.1,29.4)+.9*an_aus(t,31.6,32.2,46.8,47.05)+.3*(t<9); wut=an_aus(t,9.1,9.5,11.6,12.0)+an_aus(t,29.1,29.4,31.5,32); schreck=an_aus(t,46.85,47.05,49.2,50.5)+.8*an_aus(t,15.5,15.7,16.8,17.4)+.6*an_aus(t,49.6,50.,52.8,53.4); lach=an_aus(t,53.5,53.7,55.2,55.6); qual=th(t,56.4,56.6); zu=max(blinzeln(t,12,((45.9,48),(56.3,60))),.45*lach*(.5+.5*math.sin(t*9)),.35*qual*(t>60)); of=max(of,.105*qual*(1-.78*th(t,59.3,60.8))*(.82+.18*math.sin(t*9)),.016*schreck,.020*lach); e=.008*grins+.009*lach-.006*wut-.005*schreck-.013*qual
        ex=[]; sw=an_aus(t,47.0,47.7,60,61)*1.
        if sw>.02:
            z_=max(0,min(1,(t-47.1)/2.6)); z2=max(0,min(1,(t-54.0)/2.0))
            def schweiss(F):
                for (x0,y0,x1,y1),u in(((.205,.60,.235,.40),z_),((-.190,.62,-.232,.43),z2)):
                    if u>0: x=x0+(x1-x0)*u; y=y0+(y1-y0)*u; F.strich(GZ.weich([(x,y+.035),(x,y+.012),(x,y)],12),[.003,.004,.005,.007,.009,.0105,.012,.0125,.012,.010,.007,.004],'#e9f8ff',.95*sw)
            ex=[schweiss]
        # vor Entsetzen werden die Pupillen klein und zittern
        kl=round(1-.34*max(qual*(1-th(t,59.6,61)),.55*schreck),2); a0=s.__dict__.setdefault('r_iris',{**Z_AUGE,**s.r.sp.get('auge',{})}['iris']); bl=s._blick(s.R,t,31)
        if kl!=getattr(s,'r_kl',1.): s.r_kl=kl; s.r.bild_['k']=None; s.r.sp['auge']={**s.r.sp.get('auge',{}),'iris':(a0[0]*kl,a0[1]*kl)}
        if kl<.9: bl=(round(bl[0]+.0022*math.sin(t*47),4),round(bl[1]+.0015*math.sin(t*39+1),4))
        s.r.gesicht(o=round(max(.03,(1-zu)*(.86+.24*schreck+.26*qual*(t<60)-.16*grins)),2),runter=round(.20+.55*wut+.25*grins-.35*schreck-.45*qual,2),brauehoch=round(.10+.55*schreck+.6*qual+.2*lach,2),hoch=round(.15*lach+.4*qual,2),blick=bl,mundart=dict(P=s._mundform(1.08,br*(1+.16*grins+.15*lach+.10*qual),e,0.,.015*qual*(1-.7*th(t,59.3,60.8))),offen=round(of,3) if of>.004 else 0,rund=.7,zahn=.24 if qual>.2 else .55 if lach>.2 else .35),extra=ex)
    def baecker_gesicht(s,t):
        of,br=mund('B',t); angst=an_aus(t,9.7,10.,12.,13.)+.8*an_aus(t,29.3,29.7,33,34)+an_aus(t,56.4,56.7,64,66); kraft=an_aus(t,14.5,14.9,15.4,15.5); staun=an_aus(t,15.45,15.6,17.2,17.8)+.7*an_aus(t,49.4,49.8,52,53); nett=an_aus(t,17.4,18.0,21,22)+.6*an_aus(t,50,50.6,55,56); zu=max(blinzeln(t,13),.55*kraft); of=max(of,.050*staun,.014*angst,.012*kraft)
        s.b.gesicht(o=round(max(.03,(1-zu)*(.92+.20*staun+.14*angst)),2),runter=round(.55*kraft-.25*nett,2),brauehoch=round(.12+.6*staun+.55*angst+.3*nett-.2*kraft,2),hoch=round(.55*angst+.35*nett,2),blick=s._blick(s.B,t,41),mundart=dict(P=s._mundform(1.1,br,.007*nett-.005*angst-.002*kraft),offen=round(of,3) if of>.004 else 0,rund=.8,zahn=.8 if kraft>.3 else .35))
    def lia_gesicht(s,t):
        of,br=mund('M',t); wein=(1-th(t,24.2,25))+an_aus(t,31.5,32.3,38.,40.); kraft=an_aus(t,25.2,25.6,28.3,28.9)+.7*an_aus(t,38.6,38.9,39.5,39.9); angst=an_aus(t,29.3,29.6,34.5,35.5)+an_aus(t,56.4,56.7,60.4,61.); froh=an_aus(t,49.5,49.9,51.3,51.7); ernst=an_aus(t,45.8,46.3,49.,49.4)+an_aus(t,51.4,51.8,56.3,56.6); zu=max(blinzeln(t,14),.50*kraft,.55*(t<19)*(.7+.3*math.sin(t*2))); of=max(of,.030*froh,.012*angst,.010*kraft); zi=.0016*math.sin(t*21)*min(1,wein); ex=[]; nass=min(1.,(1-th(t,26.5,28))+an_aus(t,31.6,32.4,42,44)); L1=max(0.,min(1.,(t-21.9)/1.3)) if t<29 else max(0.,min(1.,(t-32.5)/1.6)); wisch=1-th(t,23.45,23.8) if t<29 else 1-th(t,42,43.5); L2=max(0.,min(1.,(t-33.2)/1.8)) if t>30 else 0.
        if nass>.02:
            def traene(F):
                for a_ in(1,-1): F.strich(GZ.weich([(a_*.085,.326),(a_*.150,.312),(a_*.220,.332)],24),GZ.anschwell(24,.3,.3,.0100),'#e6f5ff',.9*nass)
                for a_,L_ in((-1,L1),(1,L2)):
                    if L_>0 and wisch>.02:
                        W=GZ.weich([(a_*.168,.316),(a_*.176,.270),(a_*.168,.215),(a_*.140,.160),(a_*.120,.120)],40); m_=max(4,int(40*L_)); w_=[.0070*(1+.15*math.sin(i*.6))+.0062*math.exp(-((i-m_+4)/3.)**2) for i in range(m_)]; F.strich(W[:m_],[q*1.35 for q in w_],'#8fb4cc',.55*wisch); F.strich(W[:m_],w_,'#eaf7ff',.95*wisch)
            ex=[traene]
        s.m.gesicht(o=round(max(.03,(1-zu)*(.94+.14*angst+.12*froh-.10*min(1,wein))),2),runter=round(.45*kraft+.45*ernst-.15*froh,2),brauehoch=round(.10+.35*min(1,wein)+.45*angst+.45*froh,2),hoch=round(.75*min(1,wein)+.55*angst,2),blick=s._blick(s.M,t,51),mundart=dict(P=s._mundform(.80,br*(1+.15*froh),.009*froh-.006*min(1,wein+angst)-.003*ernst,zi),offen=round(of,3) if of>.004 else 0,rund=.85 if froh>.3 else .62,zahn=.45 if kraft>.3 else .3),extra=ex)
    # ---------------------------------------------------------------- alles
    def setze(s,T):
        t=st(T); s.t=t; s.cam=stell_kamera(t); D=s.held.D; M=klinge_M(t); D.teil['r'].matrix_world=M
        az=an_aus(t,58.95,59.35,63.15,63.85); bpy.data.objects['SonneFig'].rotation_euler=(rad(56),0,rad(36-62*az)); bpy.data.objects['SonneGesicht'].rotation_euler=(rad(62),0,rad(24-50*az))
        for f in(s.H,s.R,s.B,s.M):
            if not hasattr(f,'M'): f.gang(t)
        s.held_(t); s.richter_(t); s.baecker_(t); s.lia_(t); s.held_gesicht(t); s.richter_gesicht(t); s.baecker_gesicht(t); s.lia_gesicht(t); s.kt.setze(kette(t)); s.sand.setze(t); s.gh.setze(t)
        if s.O['leute']:
            r=nach(t,.0,1.2)+.8*an_aus(t,6.85,7.0,8.2,9.2)+.9*an_aus(t,15.5,15.7,16.8,18)+.8*an_aus(t,29.4,29.7,32,33.5)+1.2*th(t,56.45,56.7)*(1-th(t,63,65)); menge_setzen(s.O['leute'],T,min(1.3,r)); s.O['wimpel'].setze(T); s.O['banner'].setze(T); s.O['stand']['dach'].setze(T); [h['t'].setze(T) for h in s.O['huetten']]
    def reich(s,a=0,b=None,d=.1):
        R=[]
        for t in np.arange(a,b or DAUER,d):
            s.held_(t); s.richter_(t); s.baecker_(t); s.lia_(t)
            for n,f in(('H',s.H),('R',s.R),('B',s.B),('M',s.M)):
                for q,v in f.kurz.items():
                    if v>.012: R.append((n+q,round(float(t),1),int(v*1000)))
        return '\n'.join(n+': '+' '.join(f'{t}:{f}' for m_,t,f in R if m_==n) for n in sorted({r[0] for r in R}))
def festigen(pre,grob=()):
    """Starre Dinge: Umriss fest einrechnen, damit gleiche Koerper sich ein Netz teilen (spart Speicher und Zeit). grob: Namensanfang -> Anteil der Flaechen"""
    G={}
    for o in bpy.data.objects:
        if o.type=='MESH' and o.name.startswith(pre) and not o.find_armature() and len(o.modifiers): G.setdefault((o.data.name,tuple((m.type,round(getattr(m,'thickness',0),5)) for m in o.modifiers)),[]).append(o)
    n0=n1=0; grob=dict(grob)
    for (dn,_),L_ in G.items():
        o=L_[0]; n0+=len(o.data.polygons)*len(L_); r=next((v for k,v in grob.items() if o.name.startswith(k)),None); hv=o.hide_viewport; o.hide_viewport=False
        if r and len(o.data.polygons)>4000: m=o.modifiers.new('grob','DECIMATE'); m.ratio=r; o.modifiers.move(len(o.modifiers)-1,0)
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); me.name=dn+'_fest'
        for q in L_: q.modifiers.clear(); q.data=me
        o.hide_viewport=hv; n1+=len(me.polygons)
    print('FEST',len(G),'Netze, Flaechen',n0,'->',n1,flush=True)
def duenner(m,name,k):
    o=bpy.data.objects[name]; n=len(o.data.vertices); C=np.zeros(n*3); o.data.vertices.foreach_get('co',C); C=C.reshape(-1,3); w=np.clip((C[:,2]-.42)/.08,0,1)*np.clip((.98-C[:,2])/.06,0,1)
    for q,z in(('l',1),('r',-1)):
        a,b=np.array(m.p.b['thigh_'+q]['h']),np.array(m.p.b['calf_'+q]['h']); d=b-a; u=np.clip(((C-a)@d)/(d@d),0,1.2); c=a+u[:,None]*d; i=(C[:,0]*z>0); C[i]+=((c-C)*(1-k)*w[:,None])[i]
    o.data.vertices.foreach_set('co',C.ravel()); o.data.update()
def _gr(name,obs,art):
    c=bpy.data.collections.new(name)
    for o in obs: c.objects.link(o)
    for q in c.collection_objects: q.light_linking.link_state=art
    return c
class Kettenteil:
    """Kette aus 90 festen Gliedern, folgt den Seilpunkten"""
    def __init__(s,mat,L=.050,W=.034,r=.0072,schritt=.0402):
        s.n=int(LG/schritt); s.d=schritt; a=np.arange(16)*2*np.pi/16; b=np.arange(7)*2*np.pi/7; cx,cy=np.cos(a),np.sin(a); ex=np.sign(cx)*np.abs(cx)**.8*(L/2); ey=np.sign(cy)*np.abs(cy)**.8*(W/2); nx,ny=cx/L,cy/W; l=np.hypot(nx,ny); nx/=l; ny/=l; s.T=np.stack([ex[:,None]+nx[:,None]*np.cos(b)*r,ey[:,None]+ny[:,None]*np.cos(b)*r,np.tile(np.sin(b)*r,(16,1))],-1).reshape(-1,3); m=len(s.T); F_=[(k*m+i*7+j,k*m+((i+1)%16)*7+j,k*m+((i+1)%16)*7+(j+1)%7,k*m+i*7+(j+1)%7) for k in range(s.n) for i in range(16) for j in range(7)]; s.o=mesh_ob('SKette',np.tile(s.T,(s.n,1)).tolist(),F_); s.o.data.materials.append(mat); store_rest(s.o); outline(s.o,.0018)
    def setze(s,x):
        x=np.asarray(x,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))]; L=d[-1]; u=(np.arange(s.n)+.5)/s.n*L; P=np.stack([np.interp(u,d,x[:,k]) for k in range(3)],1); e=.012; A=np.stack([np.interp(u+e,d,x[:,k])-np.interp(u-e,d,x[:,k]) for k in range(3)],1); A/=np.linalg.norm(A,axis=1)[:,None]+1e-9; up=np.array((0.,1.,.15)); V_=[]
        for k in range(s.n):
            t=A[k]; up=up-t*up.dot(t); up/=np.linalg.norm(up)+1e-9; si=np.cross(t,up); q,w=(up,si) if k%2==0 else (si,-up)
            if P[k,2]<.05 : f=(.05-P[k,2])/.034; z=np.array((0,0,1.)); z=z-t*z.dot(t); h=np.cross(z,t); g=.35 if k%2==0 else -.35; q0=h*math.cos(g)+z*math.sin(g); q=q*(1-f)+q0*f*(1 if q0.dot(q)>=0 else -1); q-=t*q.dot(t); q/=np.linalg.norm(q)+1e-9; w=np.cross(t,q)
            V_.append(P[k]+s.T[:,:1]*t+s.T[:,1:2]*q+s.T[:,2:3]*w)
        netz(s.o,np.concatenate(V_).astype(np.float32))
class Sand:
    """Sandkoerner: jede fliegt auf ihrer Wurfbahn und bleibt liegen, dann verschwindet sie im Boden"""
    def __init__(s):
        r=np.random.RandomState(5); E=[]
        def stoss(t0,x,y,n,v,auf,g,rich=(0,0)):
            a=r.rand(n)*2*np.pi; q=r.rand(n)**.6*v; E.append(np.stack([np.full(n,t0)+r.rand(n)*.05,x+np.cos(a)*.06,y+np.sin(a)*.05,np.full(n,.02),np.cos(a)*q+rich[0],np.sin(a)*q*.8+rich[1],auf*(.35+.65*r.rand(n)),g*(.5+.8*r.rand(n)),r.rand(n)*6.28],1))
        stoss(-.045,*P1,170,2.1,3.3,.016); stoss(DAUER-.045,*P1,170,2.1,3.3,.016); stoss(15.44,*P1,70,.9,2.6,.013); stoss(LAND-.01,*P1,110,1.5,2.4,.014); stoss(16.68,SITZ.x,SITZ.y,90,1.6,1.5,.014); stoss(49.45,*P1,40,.7,1.5,.012); stoss(49.75,.15,.0,50,.8,1.4,.012,(1.0,0)); stoss(52.60,*P2,80,1.2,2.0,.013); stoss(56.5,*P2,110,1.5,2.6,.015); stoss(57.33,*P2,80,1.3,2.2,.014); stoss(58.2,*P2,110,1.5,2.4,.015); stoss(66.45,*P2,60,.9,1.6,.013); stoss(6.82,.10,-.10,60,1.0,2.2,.012)
        for z in np.arange(26.9,28.3,.12): stoss(z,.0,.33,7,.5,.7,.009,(0,-.6))
        for z in np.arange(64.8,66.4,.10): stoss(z,*P2,9,.6,1.0,.011)
        s.E=np.concatenate(E); s.N=620; o8=np.array([(1,0,0),(0,1,0),(-1,0,0),(0,-1,0),(0,0,1),(0,0,-1)],float)*(1,.8,.7); s.v=o8; F8=[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)]; s.o=mesh_ob('SSand',[(0,0,-90)]*(s.N*6),[tuple(k*6+i for i in f) for k in range(s.N) for f in F8]); s.o.data.materials.append(toon('SSandM','#e2bd8a','#a2745f','#5a3e50',rim=.2,brush=.05,line_id=.2)); s.o.visible_shadow=False; store_rest(s.o)
    def setze(s,t):
        E=s.E; u=t-E[:,0]; m=(u>0)&(u<2.2); e=E[m]; u=u[m]; V_=np.full((s.N,6,3),-90.); n=min(len(e),s.N)
        if n:
            e,u=e[:n],u[:n]; T_l=(e[:,6]+np.sqrt(e[:,6]**2+2*9.81*.02))/9.81; w=np.minimum(u,T_l); dr=np.exp(-.5*w); p=np.stack([e[:,1]+e[:,4]*w*dr,e[:,2]+e[:,5]*w*dr,np.maximum(.006,.02+e[:,6]*w-4.905*w*w)],1); g=e[:,7]*np.clip((2.2-u)/.9,0,1); a=e[:,8]+w*14; c,si=np.cos(a),np.sin(a); R=np.zeros((n,3,3)); R[:,0,0]=c; R[:,0,2]=si; R[:,1,1]=1; R[:,2,0]=-si; R[:,2,2]=c; V_[:n]=p[:,None]+np.einsum('nij,kj->nki',R,s.v)*g[:,None,None]
        netz(s.o,V_.reshape(-1,3).astype(np.float32))
GA=[]      # je Haltung: Handgelenk und Armrichtung (von unten zur Hand) im eigenen Raum
def geisterhand(m):
    """Hand und Unterarm des Baeckers als leuchtende Geisterhand: zwei Haltungen, nach unten lang auslaufend. Ursprung: Handflaeche; +z Richtung Finger, Handflaeche zeigt nach +y"""
    p=m.p; G=[]; GA.clear(); o=m.haut; n=len(o.data.vertices); nm={g.index:g.name for g in o.vertex_groups}; mg=leuchtgeist()
    for v_,(an,da) in enumerate(((F4((26,34,20),(30,38,24),(34,42,26),(40,46,28)),(22,22,20)),(F4((58,76,46)),(30,34,30)))):
        p.reset(); p.aim('upperarm_r',(-1,0,0)); p.aim('lowerarm_r',(0,0,1)); p.hand('r',V(1,0,0),V(0,0,1)); p.curl('r',(60,75,45),da,each=dict(zip(('index','middle','ring','pinky'),[tuple(r) for r in an]))); h=p.P['hand_r']; c=h+p.D['hand_r']@((p.b['middle_01_r']['h']-p.b['hand_r']['h'])*.70); nn=(p.D['hand_r']@p.g['r']['n']).normalized(); K=Matrix((Vector((0,0,1)).cross(-nn)*-1,nn,Vector((0,0,1)))); ids=[];C=[]; mp={}
        for v in o.data.vertices:
            W=[(nm[g.group],g.weight) for g in v.groups if nm[g.group] in p.b and g.weight>.001]; s_=sum(w for _,w in W)
            if not W or not max(W,key=lambda q:q[1])[0].startswith(('lowerarm_r','hand_r','thumb','index','middle','ring','pinky')): continue      # nur Unterarm und Hand, keine Schulterstuecke
            q=Vector()
            for b,w in W: q+=(p.P[b]+p.D[b]@(v.co-p.b[b]['h']))*(w/s_)
            if q.z<p.P['hand_r'].z-.035: continue
            mp[v.index]=len(C); C.append(K@(q-c))
        F_=[tuple(mp[i] for i in f.vertices) for f in o.data.polygons if all(i in mp for i in f.vertices)]; zu=min(v.z for v in C); O=[mesh_ob('SGeistTeil',[tuple(v) for v in C],F_)]; e=K@((p.P['lowerarm_r']+p.P['hand_r'])/2-c); e0=K@(p.P['hand_r']-c); d=(e0-e).normalized(); GA.append((e0.copy(),d.copy())); O[0].data.materials.append(mg); [store_rest(q) for q in O if 'rest' not in q.data.attributes]; j=join(O,f'SGeist{v_}'); j.data.materials.clear(); j.data.materials.append(mg); j.data.polygons.foreach_set('material_index',np.zeros(len(j.data.polygons),np.int32)); j.hide_render=True; outline(j,.0035,bpy.data.materials.get('GeistKontur') or outline_mat('GeistKontur','#062a33')); j.visible_shadow=False; G.append(j)
    return G
def leuchtgeist():
    m=mat_new('SGeistM'); n=NT(m.node_tree); lw=n.add('ShaderNodeLayerWeight',i={'Blend':.35}).outputs['Facing']; ge=n.add('ShaderNodeNewGeometry'); at=n.add('ShaderNodeAttribute',attribute_name='rest').outputs['Vector']; nz=n.add('ShaderNodeTexNoise',i={'Vector':at,'Scale':9.,'Detail':3.}).outputs[0]; d=n.add('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:ge.outputs['Normal'],1:(.45,-.55,.70)}).outputs['Value']; c=n.mix(n.step(d,.10,.16),hexc('#0f5f6c'),hexc('#35b3a8')); c=n.mix(n.step(d,.78,.84,0,.75),c,hexc('#9ff2e4')); c=n.mix(n.step(nz,.60,.66,0,.45),c,hexc('#0c4f5e')); u=n.add('ShaderNodeAttribute',attribute_name='tief').outputs['Fac']; c=n.mix(n.step(u,.15,.95,0,.92),c,hexc('#0a3d49')); c=n.mix(n.step(lw,.66,.74,0,.85),c,n.mix(n.step(u,.3,1.,0,.8),hexc('#c8fff4'),hexc('#1f8d90'))); e=n.add('ShaderNodeEmission',i={'Color':c,'Strength':1.02}); n.add('ShaderNodeOutputMaterial',i={0:e.outputs[0]}); a=n.add('ShaderNodeOutputAOV'); a.aov_name='ID'; a.inputs[1].default_value=.03; return m
class Geister:
    """Haende der Toten: greifen aus dem Sand, der Arm biegt sich wie ein echter Arm mit Ellbogen. An der Klinge (t,f auf der Klinge), am Handgelenk oder am Stiefel. Wurzel bleibt fest im Boden"""
    NR,NS=22,14
    def __init__(s,G,film):
        s.f=film; r=random.Random(17); L_=[dict(a=6.84,z=8.55,t=.30,f=.55,s=-1,g=1.12,w=-12,v=0,aus=.34,q=.10)]; s.L=L_
        for i in range(15): L_.append(dict(a=(56.22,57.10,57.95)[i%3]+.16*r.random(),z=63.0+1.2*r.random(),t=.04+.30*((i*.618)%1),f=r.uniform(.15,.85),s=-1,g=r.uniform(.70,.98),w=r.uniform(-34,34),v=i%2,aus=r.uniform(.26,.62),q=r.uniform(-.34,.34)))
        for i in range(30): L_.append(dict(a=64.55+1.75*i/30+.1*r.random(),z=67.05+.25*r.random(),t=.03+.72*((i*.618+.3)%1),f=r.uniform(.05,.95),s=-1,g=r.uniform(.72,1.0),w=r.uniform(-30,30),v=i%2,aus=r.uniform(.28,.80),q=r.uniform(-.5,.5)))
        for q in 'lr': L_.append(dict(a=60.0,z=99,wrist=q,g=.92,v=1,w=12 if q=='l' else -12,aus=.22,q=.16 if q=='l' else -.16)); L_.append(dict(a=57.6+.3*(q=='l'),z=60.3,arm=q,g=.90,v=1,w=10 if q=='l' else -10,aus=.26,q=.22 if q=='l' else -.22))
        s.O=[]; s.A=[]; s.E=[]; hm=toon('SHaufenM','#d6a873','#b07f66','#5d3f4c',brush=.06,brush_scale=7,rim=.05,line_id=.2); n,k=s.NR,s.NS; F=[(j*k+i,j*k+(i+1)%k,(j+1)*k+(i+1)%k,(j+1)*k+i) for j in range(n-1) for i in range(k)]; mg=bpy.data.materials['SGeistM']
        for i,d in enumerate(L_):
            o=kopie(G[d['v']],f'SGeistH{i}'); o.visible_shadow=False; s.O.append(o)
            a=mesh_ob(f'SGeistA{i}',[(.05*math.cos(2*math.pi*c/k),.05*math.sin(2*math.pi*c/k),-.05*j+i*3.7) for j in range(n) for c in range(k)],F); a.data.materials.append(mg); store_rest(a); at=a.data.attributes.new('tief','FLOAT','POINT'); at.data.foreach_set('value',np.repeat(np.linspace(0,1,n),k).astype(np.float32)); outline(a,.0035,bpy.data.materials['GeistKontur']); a.visible_shadow=False; a.hide_render=True; s.A.append(a)
            # aufgewuehlter Sand rund um jeden Arm
            m_=18; V_=[]; f1,f2=r.uniform(0,6),r.uniform(0,6)
            for rr,hh in((.034,-.02),(.052,.050),(.072,.066),(.108,.034),(.165,-.008)):
                for c in range(m_): w_=2*math.pi*c/m_; q_=1+.16*math.sin(3*w_+f1)+.10*math.sin(5*w_+f2); V_.append((rr*(1+.18*math.sin(2*w_+f2))*math.cos(w_),rr*(1+.18*math.sin(2*w_+f2))*.9*math.sin(w_),hh*q_))
            b=mesh_ob(f'SGeistE{i}',V_,[(j*m_+c,j*m_+(c+1)%m_,(j+1)*m_+(c+1)%m_,(j+1)*m_+c) for j in range(4) for c in range(m_)]); b.data.materials.append(hm); [setattr(q,'use_smooth',True) for q in b.data.polygons]; store_rest(b); b.visible_shadow=False; b.hide_render=b.hide_viewport=True; s.E.append(b)
    def ziel(s,d,t,M=None):
        """Punkt, Flaechenrichtung nach aussen"""
        if 't' in d: M=M or klinge_M(t); n=(M.to_3x3()@Vector((0,1,0))).normalized()*d['s']; return M@s.f.held.D.pkt('r',d['t'],d['f'])+n*.040*d['g'],n
        f=s.f.R; q=d.get('wrist') or d.get('arm'); a,b=f.w('hand_'+q),f.w('lowerarm_'+q); n=Vector((0,-1,0)); return a.lerp(b,.18 if 'wrist' in d else .30)+n*.052,n
    def setze(s,t):
        M=klinge_M(t); hell=0.; mitte=Vector()
        for d,o,ar,sa in zip(s.L,s.O,s.A,s.E):
            e=min(1.,max(0.,(t-d['a'])/.30)); w=max(0.,min(1.,(d['z']-t)/.35)); e=(1-(1-e)**3)*(w*w*(3-2*w)); o.hide_render=o.hide_viewport=ar.hide_render=ar.hide_viewport=e<=.001; sa.hide_render=sa.hide_viewport=True
            if e<=.001: continue
            P,n=s.ziel(d,t,M); e*=th(P.z,.02,.13); o.hide_render=o.hide_viewport=ar.hide_render=ar.hide_viewport=e<=.001
            if e<=.001: continue
            P0,n0=s.ziel(d,min(d['a']+.32,t) if 't' not in d else d['a']+.32); g=d['g']
            h=Vector((n0.x,n0.y,0)); h=h.normalized() if h.length>.2 else Vector((0,-1,0)); sei=Vector((-h.y,h.x,0))
            if 't' not in d and 'W' in d: W=d['W']
            else: W=d['W']=Vector((P0.x,P0.y,-.16))+h*(d['aus']*(.55+.5*min(1.4,P0.z)))+sei*d['q']
            pal=-n; zu_=(P-W).normalized(); up=zu_*.75+Vector((math.sin(rad(d['w']))*.5,0,.45)); up=(up-pal*up.dot(pal)).normalized(); zk=.010*math.sin(t*13+d['w'])
            H=max(.25,P.z); S=P-up*.16*g; C1=W+Vector((0,0,.50*H+.08))+h*.10+sei*(d['q']*.5); C2=S-up*(.34*H+.05)+h*(.05+.10*H)
            B=lambda u: W*(1-u)**3+C1*3*u*(1-u)**2+C2*3*u*u*(1-u)+S*u**3
            uB=next((q for q in np.linspace(.02,.6,40) if B(float(q)).z>.0),.1); wo=B(float(uB)); sa.hide_render=sa.hide_viewport=False; sa.matrix_world=T_(wo.x,wo.y,bodenS(wo.x,wo.y))@Matrix.Diagonal((.8+.4*g,.8+.4*g,min(1.,3*e)*g,1))
            if e<1:      # waechst am Arm entlang aus dem Sand und greift erst am Ende zu
                S=B(e); tg=(B(min(1,e+.01))-B(e-.01)).normalized(); up=(tg*(1-e*e)+up*e*e).normalized(); pal=(pal-up*pal.dot(up)).normalized(); P=S+up*.16*g
            P=P+Vector((zk,0,0)); x=pal.cross(up); R=Matrix((x,pal,up)).transposed(); o.matrix_world=T_(*P)@R.to_4x4()@Matrix.Scale(g,4); g_=e*(1. if 't' in d else .12); hell+=g_; mitte+=P*g_
            e0,dl=GA[d['v']]; E0=P+R@(e0*g); dw=(R@dl).normalized(); K=[E0+dw*.012*g,E0-dw*.05*g]; u0=e; A=K[-1]; v=e; L=[B(e*q) for q in np.linspace(1,0,s.NR-1)][1:]; L[0]=L[0].lerp(A,.35); K+=L; K=np.array([tuple(q) for q in K],np.float64)
            for _ in range(2): K[2:-1]=.5*K[2:-1]+.25*(K[1:-2]+K[3:])
            l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))])/g; rr=np.interp(l,(0,.03,.06,.14,.22,.31,.37,.43,.56,.76,1.15,2.5),(.022,.0335,.034,.043,.041,.031,.038,.033,.040,.034,.024,.016))*g
            tg=np.gradient(K,axis=0); tg/=np.linalg.norm(tg,axis=1,keepdims=True)+1e-9; u=np.array(tuple(x)); ca=np.arange(s.NS)*2*math.pi/s.NS; V_=np.empty((s.NR,s.NS,3),np.float32)
            for j in range(s.NR): u=u-tg[j]*(u@tg[j]); u/=np.linalg.norm(u)+1e-9; q=np.cross(tg[j],u); V_[j]=K[j]+rr[j]*(np.cos(ca)[:,None]*u+np.sin(ca)[:,None]*q)
            ar.data.vertices.foreach_set('co',V_.ravel()); ar.data.update()
        g=s.f.gl; g.data.energy=min(9.,2.6*hell**.6) if hell>0 else 0.
        if hell>0: p=mitte/hell; g.location=(p.x+.1,p.y-.35,max(.35,p.z))
# ------------------------------------------------------------- Ausgabe
FA={'SBoden':(.80,.64,.46),'SRippen':(.88,.80,.66),'SHuette':(.36,.34,.48),'SLeute':(.55,.42,.5),'SKette':(.45,.48,.55),'SGeist':(.3,.95,.85),'Lia_':(.80,.58,.22),'Lia_Haut':(.92,.74,.6),'Lia_Kopf':(.92,.74,.6),'Lia_Haare':(.3,.2,.2),'Baecker_':(.5,.38,.28),'Baecker_Schuerze':(.95,.92,.86),'Baecker_Muetze':(.95,.92,.86),'Baecker_Haut':(.8,.45,.38),'Baecker_Kopf':(.82,.6,.46),'Richter_':(.93,.93,.96),'Richter_Haut':(.93,.8,.72),'Richter_Kopf':(.93,.8,.72),'Richter_Haare':(.88,.84,.74),'Richter_Stiefel':(.15,.13,.2),'Koerper':(.85,.66,.5),'Kopf':(.85,.66,.5),'Haare':(.12,.11,.16),'Bart':(.12,.11,.16),'STotTuch':(.9,.86,.8),'SBlut':(.7,.05,.1),'SWolke':(.95,.88,.72),'SSand':(.75,.55,.38),'SBanner':(.85,.8,.7),'SStand':(.45,.38,.4),'SBrote':(.8,.5,.25),'SGlaeser':(.7,.1,.15),'SDach':(.85,.35,.3),'SMehl':(.9,.84,.7)}
def grob(ts,ziel,res=(216,384),s=None):
    import cv2; s=s or Film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sh.show_shadows=True; sc.display.light_direction=(-.5,-.6,.62); sh.shadow_intensity=.35; sc.display.render_aa='FXAA'; sc.world.color=(.95,.80,.58); sh.background_type='WORLD'; sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; t0=time.time(); R=[]
    for q in sc.objects:
        if q.type!='MESH': continue
        for k in sorted(FA,key=len):
            if q.name.startswith(k): q.color=(*FA[k],1)
        for mm_ in q.modifiers:
            if mm_.name=='Kontur': mm_.show_render=mm_.show_viewport=False
    for T in ts:
        s.setze(T); f=f'/dev/shm/sg{T:.3f}_{os.getpid()}.png'; sc.render.filepath=f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); q=cv2.imread(f); os.remove(f); cv2.putText(q,f'{T:.2f}',(4,16),0,.5,(20,20,120),1); R.append(q)
    k=min(3 if res[0]>550 else 4 if res[0]>400 else 6 if res[0]>250 else 10,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
import ctypes; _trim=ctypes.CDLL('libc.so.6').malloc_trim; GRENZE=float(os.environ.get('SPEICHER','10'))
def schatten_doppel():
    """grobe Schattenwerfer; sie kommen in dieselben Lichtgruppen wie ihre Vorbilder. Leute und Dinge ringsum werfen keinen Schatten auf die Figuren (spart Rechenzeit)"""
    import schattig; d=schattig.Doppel(ausser=('SGeist','SWolke','SSand')); C=bpy.data.collections; fern=('SLeut','SHuette','SStand','SBrote','SGlaeser','SMehl','SFass','Fass','SKiste','SBrunnen','SFels','Fels','STot','SHaar','Becher','Glas','Brot','Korb')
    for c in(C['SOhneRippen'],C['SOhneHaar']):
        for o in bpy.data.objects:
            if o.type=='MESH' and o.name.startswith(fern) and o.name not in c.objects: c.objects.link(o)
    for c in(C['SOhneRippen'],C['SOhneHaar']):
        for o,q in d.P:
            if o.name in c.objects and q.name not in c.objects: c.objects.link(q)
        for q in c.collection_objects: q.light_linking.link_state='EXCLUDE'
    return d
def render(idx,res=RES,smp=SMP,out=None,s=None):
    s=s or Film(); s.setze(0.); import schattig; dop=s.dop=getattr(s,'dop',None) or schatten_doppel(); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size=os.environ.get('POOL','512'); print('BAU',flush=True); erst=True
    for i in idx:
        dst=f'{out or EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        T=i/FPS; t0=time.time(); s.setze(T); dop.folgen(); t1=time.time(); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update()
        if erst: bpy.ops.render.render(write_still=False); erst=False      # erstes Bild nach dem Start hat noch kein volles Licht
        bpy.ops.render.render(write_still=True); _trim(0); (R,f),cp=cam_info(sc.camera,sc); json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=T,tau=T,i=i,held=[0,0,-50]),open(dst+'.json','w')); sp=int(open("/proc/self/statm").read().split()[1])*4096/1e9; print(f'R {i} T{T:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f} speicher {sp:.2f}',flush=True)
        if not out and sp>GRENZE: print('NEUSTART wegen Speicher',flush=True); break
I_=lambda x:[min(NB-1,int(round(float(q)*FPS))) for q in x.split(',')]
if __name__=='__main__':
    m=sys.argv[1]; L_=lambda: [float(x) for x in sys.argv[3].split(',')]
    if m=='grob': grob(L_(),sys.argv[2])
    if m=='grobl': grob(L_(),sys.argv[2],(324,576))
    if m=='nah': grob(L_(),sys.argv[2],(594,1056))
    if m=='lauf':      # Bewegungsvorschau: lauf ordner teil teile schritt
        o_,k_,n_,c_=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); os.makedirs(o_,exist_ok=True); import cv2; grob([0.],'/dev/shm/x%d.jpg'%k_,(360,640),s:=Film()); sc=bpy.context.scene
        for j_,i in enumerate(range(0,NB,c_)):
            if j_%n_!=k_ or os.path.exists(f'{o_}/{i:04d}.png'): continue
            s.setze(i/FPS); sc.render.filepath=f'{o_}/{i:04d}.png'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); _trim(0)
    if m=='reich': s=Film(False); s.setze(0.); print('REICH\n'+s.reich(d=.2),flush=True)
    if m=='test': os.makedirs(EX+'/t',exist_ok=True); render(I_(sys.argv[2]),(540,960),2,EX+'/t')
    if m=='fein': os.makedirs(EX+'/g',exist_ok=True); render(I_(sys.argv[2]),RES,SMP,EX+'/g')
    if m=='render':
        I=[i for i in range(NB) if not os.path.exists(f'{EX}/{i:04d}.json')]; kl=lambda i: 0 if i%6==0 else 1 if i%6==3 else 2; I.sort(key=(lambda i:(kl(i),-i)) if sys.argv[2]=='rueck' else (lambda i:(kl(i),i)))
        if I: render(I[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='plan':
        R_=[];p_=[];f_=[]; bpy.context.scene.render.resolution_y=1920
        for i in range(NB): stell_kamera(st(i/FPS)); (R,f),cp=cam_info(bpy.context.scene.camera,bpy.context.scene); R_.append(np.array(R)); p_.append(np.array(cp)); f_.append(f/1920)
        np.savez(WD+'/s_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=np.zeros((NB,3))+(0,0,-50),tau=np.arange(NB)/FPS)
    quit_()
