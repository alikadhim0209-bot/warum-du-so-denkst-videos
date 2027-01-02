"""Gemeinsamer Kern der kurzen Filme: Uhr, Schritte, Mundbewegung, Blinzeln, Figuren mit Armzustaenden, Vorschau, Rechnen. Jeder Film ruft kern.ein(...) auf"""
import bpy,math,os,sys,json,time,random,ctypes,numpy as np; from mathutils import Vector,Matrix; from scipy.interpolate import PchipInterpolator as PC
from scene import render_setup,cam_info,quit_
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RES,SMP=(1080,1920),2; FPS=30
class CFG: name='x'; TEXT=[]; DAUER=60.; NB=1800; st=staticmethod(lambda t:t); MU={}; farben={}; himmel=(.2,.2,.3); ausser=(); fern=(); ohne=()
def V(*a): return Vector(a)
T_=lambda x=0,y=0,z=0: Matrix.Translation((x,y,z))
rad=math.radians
ez=lambda x:(lambda q:q*q*(3-2*q))(min(1.,max(0.,x)))
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
def ruhe(t,q): return sum(a*math.sin(t*w+q*p) for a,w,p in((.55,1.35,1.),(.28,2.9,2.3),(.17,5.3,3.7)))
class Kurve:
    def __init__(s,K): z=[k[0] for k in K]; s.a,s.b=z[0],z[-1]; s.f=PC(z,np.array([np.r_[tuple(np.atleast_1d(np.array(x,float)).ravel() for x in k[1:])] for k in K]),axis=0)
    def __call__(s,t): return s.f(min(s.b,max(s.a,t)))
class Geher:
    """Fuesse: stehen fest, heben ab, setzen auf. Wurzel folgt weich der Mitte der Fuesse"""
    def __init__(s,x,y,yaw,breite,aus=12.): s.b=breite; s.aus=aus; s.S={q:[] for q in 'lr'}; s.p0={q:s.stand(x,y,yaw,q) for q in 'lr'}; s.p=dict(s.p0); s.W=[(-9.,x,y,yaw)]; s.wb=yaw
    def stand(s,x,y,yaw,q): k=1 if q=='l' else -1; a=rad(yaw); return (x+k*s.b*math.cos(a),y+k*s.b*math.sin(a),yaw+k*s.aus)
    def dreh(s,w):
        """kuerzester Weg von der jetzigen Blickrichtung des Koerpers; beide Fuesse drehen so immer in dieselbe Richtung"""
        s.wb=s.wb+((w-s.wb+180)%360-180); return s.wb
    def schritt(s,q,a,b,ziel,hoch=.055): s.S[q].append((a,b,s.p[q],ziel,hoch)); s.p[q]=ziel; L_,R_=s.p['l'],s.p['r']; s.W.append((b,(L_[0]+R_[0])/2,(L_[1]+R_[1])/2,(L_[2]+R_[2])/2)); return s
    def zu(s,a,b,P,yaw,n=None,lang=.55,erst=None,hoch=.055,geh=None):
        """geht durch die Punkte P und steht am Ende mit Blick yaw"""
        x0,y0,w0=s.W[-1][1:]; Q=[(x0,y0)]+list(P); D=np.r_[0,np.cumsum([math.dist(p,q) for p,q in zip(Q,Q[1:])])]; L=D[-1]; n=n or max(2,int(math.ceil(L/lang))+1); f=lambda u:(float(np.interp(u*L,D,[p[0] for p in Q])),float(np.interp(u*L,D,[p[1] for p in Q])))
        x1,y1=Q[-1]
        if erst is None: k=math.cos(rad(w0))*(x1-x0)+math.sin(rad(w0))*(y1-y0); erst='l' if k>0 else 'r'
        T=(b-a)/n; s.W.append((a,x0,y0,w0)); q=erst
        for i in range(n):
            e=i>=n-2; u=(i+1)/n
            if e: z=s.stand(x1,y1,s.dreh(yaw),q)
            else:
                u=(i+1)/(n-1); p=f(min(1,u)); p2=f(min(1,u+.05)); p1=f(max(0,u-.05)); h=math.degrees(math.atan2(p2[0]-p1[0],-(p2[1]-p1[1]))); w=h if (L>.9 if geh is None else geh) else w0+((yaw-w0+180)%360-180)*u; w=w0+((w-w0+180)%360-180) if i==0 else w; wz=yaw if u>.75 else w; w=w+((wz-w+180)%360-180)*.5*(u>.75); z=s.stand(p[0],p[1],s.dreh(w),q); z=(z[0]*.75+p[0]*.25,z[1]*.75+p[1]*.25,z[2])
            s.S[q].append((a+T*i+.02*T,a+T*(i+1)-.02*T,s.p[q],z,hoch)); s.p[q]=z; l,r=s.p['l'],s.p['r']
            s.W.append((a+T*(i+1),(l[0]+r[0])/2,(l[1]+r[1])/2,(l[2]+r[2])/2)); q='r' if q=='l' else 'l'
        return s
    def sprung(s,a,b,x,y,yaw,hoch=.0):
        x0,y0,w0=s.W[-1][1:]; s.W.append((a,x0,y0,w0))
        yaw=s.dreh(yaw)
        for q in 'lr': z=s.stand(x,y,yaw,q); s.S[q].append((a,b,s.p[q],z,hoch)); s.p[q]=z
        s.W.append((b,x,y,yaw)); return s
    def fertig(s):
        W=[s.W[0]]
        for w in s.W[1:]:
            if w[0]>W[-1][0]+1e-4: W.append(w)
            else: W[-1]=(W[-1][0],)+w[1:]
        W.append((W[-1][0]+30,)+W[-1][1:]); s.k=Kurve(W); return s
    def fuss(s,q,t):
        """x,y,yaw,Hub,Neigung (minus: Ferse hoch),Anteil Flug"""
        p=s.p0[q]; nae=None
        for a,b,p0,p1,h in s.S[q]:
            if t>=b: p=p1; letzte=b; continue
            if t>a:
                u=(t-a)/(b-a); w=math.dist(p0[:2],p1[:2]); k=min(1,w/.35); e=u*u*(3-2*u); n_=(-30*(1-u)**2.*(1 if u<1 else 0)+14*math.sin(math.pi*max(0,(u-.45)/.55))*1.0)*k; return tuple(np.array(p0)*(1-e)+np.array(p1)*e)+(h*math.sin(math.pi*u)**.9+.0,n_,1.)
            nae=(a,math.dist(p0[:2],p1[:2])); break
        n_=0.
        if nae: n_=-30*ez((t-nae[0]+.20)/.20)*min(1,nae[1]/.35)
        return tuple(p)+(0.,n_,0.)
    def wurzel(s,t): return s.k(t)
X,Y,Z=Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))
MUNDF=dict(a=(.050,1.0),e=(.026,1.05),i=(.016,1.12),o=(.034,.80),u=(.017,.70),y=(.018,.75)); MUNDF.update({'ä':(.040,1.05),'ö':(.026,.78),'ü':(.015,.72)})
def _mund(wer):
    K=[(-1,0.,1.)]
    for w,a,b,s in CFG.TEXT:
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
def mund(w,t): z=CFG.MU[w]; return tuple(float(sum(np.interp(t+d,z[:,0],z[:,k]) for d in(-.03,0,.03))/3) for k in(1,2))
def lid(t,zeiten,schnell=.23):
    z=0.
    for b in zeiten: u=t-b; z=max(z,0. if u<=0 or u>=schnell else min(1,u/.06) if u<.09 else 1-((u-.09)/(schnell-.09))**.8)
    return z
def blinzeln(t,p,nie=()):
    """unregelmaessig alle 2,5 bis 4,5 s"""
    r=random.Random(p); T=.8+r.random()*2; L_=[]
    while T<CFG.DAUER: L_.append(T); T+=2.5+2*r.random()
    return lid(t,[x for x in L_ if not any(a<x<b for a,b in nie)])
ZEIGE=dict(index=(4,8,6),middle=(52,68,40),ring=(64,80,46),pinky=(68,84,46))
def F4(a,b=None,c=None,d=None): b=b or a; c=c or b; d=d or c; return np.array((a,b,c,d),float)
LOCKER=F4((20,26,16),(28,34,20),(34,40,24),(38,42,26)); FAUST=F4((62,78,48)); OFFEN=F4((4,6,4),(6,8,5),(8,10,6),(10,12,8)); ZEIG=F4(ZEIGE['index'],ZEIGE['middle'],ZEIGE['ring'],ZEIGE['pinky'])
def mix3(a,b,q): return Vector(a).lerp(Vector(b),q)
def rot3(a,b,q):
    a,b=Vector(a).normalized(),Vector(b).normalized()
    if a.dot(b)<-.995: a=(a+Vector((.05,.03,.04))).normalized()
    return a.slerp(b,q)
class Fig:
    def __init__(s,rig,p,S,G): s.rig,s.p,s.S,s.G=rig,p,S,G; b=p.b; L=lambda a,c:(b[a]['h']-b[c]['h']).length; s.LB=L('thigh_l','calf_l')+L('calf_l','foot_l'); s.LA=L('upperarm_l','lowerarm_l')+L('lowerarm_l','hand_l'); s.hx,s.hz,s.hy=abs(b['thigh_l']['h'].x),b['thigh_l']['h'].z,b['thigh_l']['h'].y; s.az=b['foot_l']['h'].z; s.ay=b['foot_l']['h'].y; s.ball=b['ball_l']['h']-b['foot_l']['h']; s.kurz={}; s.aug=0.; s.sw=0.; s.zus=np.zeros(5); s.zb=0.; s.spin=0.; s.halt={}; s.err={}; s.still=False; s.grenz=np.array((.20,.20,30.,28.,.16)); s.heb=[]
    def stelle(s,ort,yaw,nick=0.): s.M=T_(*ort)@Matrix.Rotation(rad(yaw),4,'Z')@Matrix.Rotation(rad(nick),4,'X')@Matrix.Scale(s.S,4); s.rig.matrix_world=s.M; s.Mi=s.M.inverted(); s.R=s.M.to_3x3().normalized(); s.Ri=s.R.transposed()
    def w(s,n): return s.M@s.p.P[n]
    def haut(s,n,x): return s.M@(s.p.P[n]+s.p.D[n]@(Vector(x)-s.p.b[n]['h']))
    def auge(s): return s.M@(s.p.P['head']+s.p.D['head']@Vector((0,-.12,.11)))
    def gang(s,t,hock=0.,vor=0.,dreh=0.,seit=0.,sitz=0.,pel=0.,verl=(0,0,0),fuss=None):
        """Koerper auf die Fuesse stellen. hock: tiefer (Koerpermass), vor: Beugung nach vorn (Grad), fuss: eigene Ziele {q:(ort,pol,neig,dreh)} im Koerpermass"""
        zx,zy,zv,zd,zh=s.zus; vor+=zv; dreh+=zd; hock+=zh; verl=(verl[0]+zx,verl[1]+zy,verl[2]); p=s.p; p.reset(); x,y,yaw=s.G.wurzel(t); Fs={q:s.G.fuss(q,t) for q in 'lr'}
        if s.spin: c_,s_=math.cos(rad(s.spin)),math.sin(rad(s.spin)); Fs={q:(x+(f[0]-x)*c_-(f[1]-y)*s_,y+(f[0]-x)*s_+(f[1]-y)*c_,f[2]+s.spin)+tuple(f[3:]) for q,f in Fs.items()}; yaw+=s.spin
        a=rad(yaw); dr=.014; A={}
        for q,k in(('l',1),('r',-1)):
            fx,fy,fw,hub,ng,fl=Fs[q]; hub+=sum(h_*an_aus(t,a_-.06,a_,b_,b_+.06) for q_,a_,b_,h_ in s.heb if q_==q); b=rad(fw); R=Matrix.Rotation(b,3,'Z'); bz=Vector((fx,fy,0))+R@Vector((0,(s.ay+s.ball.y)*s.S,(s.az+s.ball.z)*s.S+hub)); an=bz-R@(Matrix.Rotation(rad(ng),3,'X')@(s.ball*s.S)); A[q]=(an,ng,fw); hp=Vector((x+k*s.hx*s.S*math.cos(a)-s.hy*s.S*math.sin(a),y+k*s.hx*s.S*math.sin(a)+s.hy*s.S*math.cos(a),0)); d=math.hypot(an.x-hp.x,an.y-hp.y); H=math.sqrt(max(.01,(s.LB*.988)**2-(d/s.S)**2))+an.z/s.S; dr=max(dr,s.hz-H); A[q][0].z+=s.zb
        s.stelle((x+verl[0],y+verl[1],-(dr+hock)*s.S+verl[2]+s.zb),yaw); s.sw=((Fs['l'][0]-Fs['r'][0])*math.sin(a)-(Fs['l'][1]-Fs['r'][1])*math.cos(a))/(.55*s.S)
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
        """haelt den Griff einer Klinge (s.klinge(q,t) liefert ihre Matrix); along: Abstand von der Griffmitte Richtung Knauf"""
        k=1 if q=='l' else -1; M=s.klinge(q,t); up=-(M.to_3x3()@Z); o=M.translation+up*along; d=(o-s.sch(q)); d-=up*d.dot(up); f=(d.normalized()+s.R@Vector((-k*innen,0,0))+up*tief).normalized(); return (o,-up if um else up,f,s.R@Vector((k*.75,.45,-.8 if not um else .1)),FAUST,(24,30,34))
    def zeigt(s,q,ziel,lang=.95,auf=None):
        d=(Vector(ziel)-s.sch(q)).normalized(); k=1 if q=='l' else -1; up=Vector(auf) if auf else Z; return (s.sch(q)+d*(s.LA*lang+.080)*s.S,up,d,s.R@Vector((k*.5,.5,-1)),ZEIG,(52,46,38))
    def punkt(s,q,ort,achse,fing,finger=OFFEN,dau=(6,8,8),pol=None,welt=False):
        """Hand an einer Stelle im Koerpermass"""
        k=1 if q=='l' else -1; return (Vector(ort) if welt else s.M@Vector(ort),(Vector(achse) if welt else s.R@Vector(achse)),(Vector(fing) if welt else s.R@Vector(fing)),s.R@Vector(pol or (k*.8,.4,-.9)),finger,dau)
    def arm(s,q,t,K):
        """K: [(Zeit, Zustandsfunktion)]; weich von einem zum naechsten"""
        i=max([j for j,h in enumerate(K) if h[0]<=t] or [0]); j=min(i+1,len(K)-1); u=th(t,K[i][0],K[j][0]) if j>i else 0.; A=K[i][1]()
        if u>0 and K[j][1] is not K[i][1]: B=K[j][1](); A=(mix3(A[0],B[0],u),rot3(A[1],B[1],u),rot3(A[2],B[2],u),mix3(A[3],B[3],u),A[4]*(1-u)+B[4]*u,tuple(a*(1-u)+b*u for a,b in zip(A[5],B[5])))
        o,ac,fi,po,an,da=A; s.halt[q]=(o,ac,fi); p=s.p; a_,c_,f_,l_=s.Mi@o,s.Ri@ac,s.Ri@fi,s.Ri@po; e=dict(zip(('index','middle','ring','pinky'),[tuple(r) for r in an])); n=('upperarm_'+q,'lowerarm_'+q); w=p.wrist_for(q,a_,c_,f_); v=w-p.P[n[0]]; d=v.length; li,mi=s.LA*.982,s.LA*.36; we=lambda x_: .5*(x_+math.sqrt(x_*x_+.0004)); s.err[q]=np.array(v)*((we(d-li)-we(mi-d))/d); p.ik(*n,w,l_); p.hand(q,c_,f_); p.curl(q,(60,75,45),da,each=e); s.kurz[q]=(p.P['hand_'+q]-w).length*s.S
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
def netz(o,V_): o.data.vertices.foreach_set('co',np.asarray(V_,np.float32).ravel()); o.data.update()
def grob(ts,ziel,res=(216,384),s=None):
    import cv2; s=s or CFG.film(); sc=render_setup(res,1); sc.render.engine='BLENDER_WORKBENCH'; sh=sc.display.shading; sh.light='STUDIO'; sh.color_type='OBJECT'; sh.show_object_outline=True; sh.show_cavity=False; sh.show_shadows=True; sc.display.light_direction=(-.5,-.6,.62); sh.shadow_intensity=.35; sc.display.render_aa='FXAA'; sc.world.color=CFG.himmel; sh.background_type='WORLD'; sc.render.film_transparent=False; sc.render.image_settings.file_format='PNG'; t0=time.time(); R=[]
    for q in sc.objects:
        if q.type!='MESH': continue
        for k in sorted(CFG.farben,key=len):
            if q.name.startswith(k): q.color=(*CFG.farben[k],1)
        for mm_ in q.modifiers:
            if mm_.name=='Kontur': mm_.show_render=mm_.show_viewport=False
    for T in ts:
        s.setze(T); f=f'/dev/shm/sg{T:.3f}_{os.getpid()}.png'; sc.render.filepath=f; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); q=cv2.imread(f); os.remove(f); cv2.putText(q,f'{T:.2f}',(4,16),0,.5,(20,20,120),1); R.append(q)
    k=min(3 if res[0]>550 else 4 if res[0]>400 else 6 if res[0]>250 else 10,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(ziel,np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,88]); print('GROB',len(ts),f'{time.time()-t0:.0f}s',flush=True)
_trim=ctypes.CDLL('libc.so.6').malloc_trim; GRENZE=float(os.environ.get('SPEICHER','10'))
def schatten_doppel():
    """grobe Schattenwerfer; sie kommen in dieselben Lichtgruppen wie ihre Vorbilder. Leute und Dinge ringsum werfen keinen Schatten auf die Figuren (spart Rechenzeit)"""
    import schattig; d=schattig.Doppel(ausser=CFG.ausser); C=bpy.data.collections; fern=CFG.fern
    for c in [C[q] for q in CFG.ohne]:
        for o in bpy.data.objects:
            if o.type=='MESH' and o.name.startswith(fern) and o.name not in c.objects: c.objects.link(o)
    for c in [C[q] for q in CFG.ohne]:
        for o,q in d.P:
            if o.name in c.objects and q.name not in c.objects: c.objects.link(q)
        for q in c.collection_objects: q.light_linking.link_state='EXCLUDE'
    return d
def render(idx,res=RES,smp=SMP,out=None,s=None):
    s=s or CFG.film(); s.setze(0.); import schattig; dop=s.dop=getattr(s,'dop',None) or schatten_doppel(); sc=render_setup(res,smp); sc.eevee.shadow_step_count=2; sc.eevee.shadow_pool_size=os.environ.get('POOL','512'); print('BAU',flush=True); erst=True
    for i in idx:
        dst=f'{out or CFG.EX}/{i:04d}'
        if os.path.exists(dst+'.json') and not out: continue
        T=i/FPS; t0=time.time(); s.setze(T); dop.folgen(); t1=time.time(); sc.render.filepath=dst+'.exr'; bpy.context.view_layer.update()
        if erst: bpy.ops.render.render(write_still=False); erst=False      # erstes Bild nach dem Start hat noch kein volles Licht
        bpy.ops.render.render(write_still=True); _trim(0); (R,f),cp=cam_info(sc.camera,sc); json.dump(dict(R=R.tolist(),f=f/res[1],p=cp.tolist(),t=T,tau=T,i=i,held=[0,0,-50]),open(dst+'.json','w')); sp=int(open("/proc/self/statm").read().split()[1])*4096/1e9; print(f'R {i} T{T:.2f} {time.time()-t0:.1f}s bau {t1-t0:.1f} speicher {sp:.2f}',flush=True)
        if not out and sp>GRENZE: print('NEUSTART wegen Speicher',flush=True); break
I_=lambda x:[min(CFG.NB-1,int(round(float(q)*FPS))) for q in x.split(',')]
def start():
    m=sys.argv[1]; L_=lambda: [float(x) for x in sys.argv[3].split(',')]
    if m=='grob': grob(L_(),sys.argv[2])
    if m=='grobl': grob(L_(),sys.argv[2],(324,576))
    if m=='nah': grob(L_(),sys.argv[2],(594,1056))
    if m=='lauf':      # Bewegungsvorschau: lauf ordner teil teile schritt
        o_,k_,n_,c_=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); os.makedirs(o_,exist_ok=True); import cv2; grob([0.],'/dev/shm/x%d.jpg'%k_,(360,640),s:=CFG.film()); sc=bpy.context.scene
        for j_,i in enumerate(range(0,CFG.NB,c_)):
            if j_%n_!=k_ or os.path.exists(f'{o_}/{i:04d}.png'): continue
            s.setze(i/FPS); sc.render.filepath=f'{o_}/{i:04d}.png'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); _trim(0)
    if m=='reich': s=CFG.film(CFG.name=='e'); s.setze(0.); print('REICH\n'+s.reich(d=.2),flush=True)
    if m=='test': os.makedirs(CFG.EX+'/t',exist_ok=True); render(I_(sys.argv[2]),(540,960),2,CFG.EX+'/t')
    if m=='fein': os.makedirs(CFG.EX+'/g',exist_ok=True); render(I_(sys.argv[2]),RES,SMP,CFG.EX+'/g')
    if m=='render':
        I=[i for i in range(CFG.NB) if not os.path.exists(f'{CFG.EX}/{i:04d}.json')]; kl=lambda i: 0 if i%6==0 else 1 if i%6==3 else 2; I.sort(key=(lambda i:(kl(i),-i)) if sys.argv[2]=='rueck' else (lambda i:(kl(i),i)))
        if I: render(I[:int(sys.argv[3]) if len(sys.argv)>3 else 28])
    if m=='plan':
        R_=[];p_=[];f_=[]; bpy.context.scene.render.resolution_y=1920
        for i in range(CFG.NB): CFG.kamera(CFG.st(i/FPS)); bpy.context.view_layer.update(); (R,f),cp=cam_info(bpy.context.scene.camera,bpy.context.scene); R_.append(np.array(R)); p_.append(np.array(cp)); f_.append(f/1920)
        np.savez(WD+f'/{CFG.name}_kamera.npz',R=np.array(R_),p=np.array(p_),f=np.array(f_),held=np.zeros((CFG.NB,3))+(0,0,-50),tau=np.arange(CFG.NB)/FPS)
    quit_()
def ein(name,text,dauer,st_,lang,film,kam,farben,himmel,ausser,fern,ohne):
    """Film anmelden"""
    CFG.name,CFG.TEXT,CFG.DAUER,CFG.st,CFG.film,CFG.kamera,CFG.farben,CFG.himmel,CFG.ausser,CFG.fern,CFG.ohne=name,text,dauer,st_,film,kam,farben,himmel,ausser,fern,ohne; CFG.NB=int(round(lang*FPS)); CFG.EX=f'{WD}/exr_{name}'; os.makedirs(CFG.EX,exist_ok=True); CFG.MU={w:_mund(w) for w in {q[0] for q in text}}
