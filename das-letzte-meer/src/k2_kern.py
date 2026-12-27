"""Bewegungskern fuer Kampf 2: weiche Kurven, feste Tritte, Nachschwingen, Hand immer am Griff.
Alles in Handlungszeit; zeit() macht daraus Filmzeit mit Zeitlupe."""
from kampf_lib import *
import numpy as np
HZ=120; DT=1./HZ
def rad(x): return math.radians(x)
_E=dict(s=(lambda u:u*u*(3-2*u),0,0),i=(lambda u:u*u,0,2),o=(lambda u:1-(1-u)**2,2,0),l=(lambda u:u,1,1),h=(lambda u:(u>=1)*1.,0,0),x=(lambda u:1-(1-u)**4,4,0),X=(lambda u:u**3,0,3))
class Kanal:
    """Werte ueber die Zeit: glatte Kurve durch alle Schluessel (keine Stopps); Buchstabe am Schluessel = eigener Verlauf des Stuecks davor"""
    def __init__(s,K):
        K=sorted(K,key=lambda k:k[0]); q=[]
        for k in K:
            if q and abs(q[-1][0]-k[0])<1e-6: q[-1]=k
            else: q.append(k)
        s.t=np.array([k[0] for k in q],float); s.v=np.array([np.atleast_1d(np.array(k[1],float)) for k in q]); s.m=[k[2] if len(k)>2 else None for k in q]; n=len(q); s.a=np.zeros_like(s.v); s.b=np.zeros_like(s.v)   # Steigung nach/vor dem Schluessel
        if n<2: return
        h=np.diff(s.t)[:,None]; d=np.diff(s.v,axis=0)/h; T=np.zeros_like(s.v)
        for i in range(1,n-1):
            w1,w2=2*h[i]+h[i-1],h[i]+2*h[i-1]; g=d[i-1]*d[i]>0; e=np.where(g,(w1+w2)/(w1/np.where(g,d[i-1],1)+w2/np.where(g,d[i],1)),0); T[i]=e
            if s.m[i] and not s.m[i+1]: T[i]=d[i-1]*_E[s.m[i]][2]
            if s.m[i+1] and not s.m[i]: T[i]=d[i]*_E[s.m[i+1]][1]
        s.T=T; s.h=h
    def __call__(s,t):
        t=np.atleast_1d(np.asarray(t,float)); n=len(s.t)
        if n==1: return np.repeat(s.v,len(t),0)
        i=np.clip(np.searchsorted(s.t,t,side='right')-1,0,n-2); u=np.clip((t-s.t[i])/s.h[i,0],0,1)[:,None]; o=np.empty((len(t),s.v.shape[1])); h=s.h[i]; a,b=s.v[i],s.v[i+1]; ta,tb=s.T[i],s.T[i+1]
        u2,u3=u*u,u*u*u; o[:]=(2*u3-3*u2+1)*a+(u3-2*u2+u)*h*ta+(-2*u3+3*u2)*b+(u3-u2)*h*tb
        for j in range(n-1):
            m=s.m[j+1]
            if m:
                g=i==j
                if g.any(): e=_E[m][0](u[g]); o[g]=a[g]+(b[g]-a[g])*e
        return o
def feder(u,f,z=.75):
    """traege Masse an einer Feder: folgt verzoegert, schwingt leicht nach"""
    x=u[0].copy(); v=np.zeros_like(x); w=2*np.pi*f; o=np.empty_like(u); n=max(1,int(np.ceil(w*DT/.25))); h=DT/n
    for i in range(len(u)):
        for _ in range(n): v=v+h*(w*w*(u[i]-x)-2*z*w*v); x=x+h*v
        o[i]=x
    return o
def glatt(u,sig):
    r=max(1,int(3*sig*HZ)); k=np.exp(-.5*(np.arange(-r,r+1)/(sig*HZ))**2); k/=k.sum(); return np.stack([np.convolve(np.pad(u[:,c],r,'edge'),k,'valid') for c in range(u.shape[1])],1)
def einheit(u): return u/np.maximum(np.linalg.norm(u,axis=-1,keepdims=True),1e-9)
class Tanz:
    """sammelt Schluessel: T.s(zeit, kanal=wert, ...) oder T.s(zeit,'o',PRESET,kanal=...)"""
    VEK=('ro','ra','rn','lo','la','ln','fl','fr','re','le')
    GRUND=dict(x=0.,y=0.,yaw=0.,flip=0.,roll=0.,drop=.05,px=0.,py=0.,byaw=0.,bx=0.,by=0.,lean=4.,dreh=0.,seit=0.,luft=0.,anker=0.,blick=1.,bhoch=0.,bseit=0.,fl=(.24,-.06,.30),fr=(-.24,.10,.34),flp=20.,frp=30.,fly=12.,fry=-12.,
        ro=(-.50,-.27,1.27),ra=(.15,.15,1),rn=(0,1,-.15),lo=(.50,-.27,1.27),la=(-.15,.15,1),ln=(0,1,-.15),re=(0,0,0),le=(0,0,0),mo=(0,0,0),kx=.5,kk=.9,kz=.10,zu=0.,glow=.4,schlitz=.1,braue=.6,griff=1.)
    def __init__(s): s.K={k:[] for k in s.GRUND}; s.Z=[]; s.FL=[]; s.F=dict(l=[],r=[]); s.L=[]
    def s(s,t,*a,**k):
        m=None; d={}
        for q in a:
            if isinstance(q,str): m=q
            else: d.update(q)
        d.update(k)
        for n,v in d.items(): s.K[n].append((t,v,m) if m else (t,v))
    def sprung(s,t0,t1,z0,z1,h): s.Z.append((t0,t1,z0,z1,h))     # Wurfbogen: h = Scheitel ueber der Verbindungslinie
    def flug(s,K): s.FL.append(K)                               # freie Hoehenkurve (Welt)
    def tritt(s,q,t0,t1,x,y,yaw=None): s.F[q].append(dict(a=t0,b=t1,xy=(x,y),yaw=yaw))
    def mit(s,q,t0,t1,x,y,dy=0.): s.F[q].append(dict(a=t0,b=t1,mit=(x,y),dy=dy))      # Fuss rutscht mit dem Koerper (Bremsen)
    def lauf(s,t0,t1,ts,erst='r',st=.60,breit=.10): s.L.append((t0,t1,ts,erst,st,breit))
class Ablauf:
    """rechnet einmal alles aus: C[name] = Werte im Raster; stell(j) setzt die Figur"""
    def __init__(s,T,dauer,mon,boden=lambda x,y:0.):
        s.T=T; s.n=int(dauer*HZ)+1; s.t=np.arange(s.n)*DT; s.mon=mon; s.boden=boden; C=s.C={}
        for k,g in T.GRUND.items():
            K=T.K[k]; C[k]=Kanal(K if K else [(0,g)])(s.t)
        z=np.array([boden(x,y) for x,y in zip(C['x'][:,0],C['y'][:,0])])[:,None]+.026
        for t0,t1,z0,z1,h in T.Z:
            i=(s.t>=t0)&(s.t<=t1); u=(s.t[i]-t0)/(t1-t0); z[i,0]+=z0+(z1-z0)*u+4*h*u*(1-u)
        for K in T.FL: k=Kanal(K); i=(s.t>=K[0][0])&(s.t<=K[-1][0]); z[i]=k(s.t[i])
        C['z']=z; s.traege()
    def traege(s):
        C=s.C; f=lambda k,q,z=.8: C.__setitem__(k,feder(C[k],q,z))
        for k in('lean','dreh','seit'): f(k,8.,.72)
        for k in('byaw','bx','by','drop','px','py'): f(k,11.,.85)
        for k in('ro','lo'): f(k,10.,.80)
        for k in('ra','la'): C[k]=einheit(feder(einheit(C[k]),6.5,.72))
        for k in('flip','roll'): f(k,14.,1.)
        f('yaw',12.,.95)
    # ---- Fuesse
    def tritte(s):
        T,C=s.T,s.C; P={q:list(T.F[q]) for q in 'lr'}; at=lambda n,t: float(np.interp(t,s.t,C[n][:,0]))
        for t0,t1,ts,erst,st,br in T.L:
            k=0; q=erst; t=t0
            while t<t1-1e-6:
                e=t+st*ts*2*.62; m=(t+e)/2+.012; y=at('yaw',m); sx=(1 if q=='l' else -1)*br; vx,vy=(at('x',m+.01)-at('x',m-.01))/.02,(at('y',m+.01)-at('y',m-.01))/.02; h=math.atan2(vx,-vy) if math.hypot(vx,vy)>.6 else rad(y); P[q].append(dict(a=t,b=min(e,t+2*ts-.05),xy=(at('x',m)+sx*math.cos(h),at('y',m)+sx*math.sin(h)),yaw=math.degrees(h)+(6 if q=='l' else -6),lauf=1)); q='r' if q=='l' else 'l'; t+=ts; k+=1
        for q in 'lr': P[q].sort(key=lambda d:d['a'])
        s.P=P; s.fuss={}
        for q in 'lr':
            W=np.zeros((s.n,5)); L=P[q]    # x,y,hoehe,yaw,pitch
            def lage(d,t):
                if 'mit' in d: a=rad(at('yaw',t)); x,y=d['mit']; return at('x',t)+x*math.cos(a)-y*math.sin(a),at('y',t)+x*math.sin(a)+y*math.cos(a),at('yaw',t)+d['dy']
                return d['xy'][0],d['xy'][1],d['yaw'] if d['yaw'] is not None else at('yaw',d['a'])
            for j,t in enumerate(s.t):
                a=[d for d in L if d['a']<=t]; b=[d for d in L if d['a']>t]; c=a[-1] if a else None; n=b[0] if b else None
                if c and (t<=c['b'] or not n):
                    x,y,w=lage(c,min(t,1e9)); r=max(0.,(t-c['b']+.07)/.07) if (n and c.get('lauf')) else 0.; W[j]=(x,y,.045*r*r,w,24*r)
                elif c is None and n: x,y,w=lage(n,n['a']); W[j]=(x,y,0,w,0)
                elif c is None: W[j]=(at('x',t)+(.16 if q=='l' else -.16),at('y',t),0,at('yaw',t),0)
                else:
                    u=(t-c['b'])/max(1e-3,n['a']-c['b']); A=lage(c,c['b']); B=lage(n,n['a']); D=math.hypot(B[0]-A[0],B[1]-A[1]); lf=c.get('lauf') or n.get('lauf'); e=u*u*(3-2*u); e=.55*u+.45*e; hz=min(.46 if lf else .20,.07+.12*D); h=hz*math.sin(math.pi*u**(.72 if lf else .9)); dw=(B[2]-A[2]+180)%360-180
                    pit=(24*(1-u)**2+62*math.sin(math.pi*min(1,u*1.15))**1.3*(1-u)-14*u*u) if lf else 22*math.sin(math.pi*u)*(1-u); W[j]=(A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e,h+.045*(1-u)**3*(1 if lf else 0),A[2]+dw*e,pit)
            s.fuss[q]=W
    # ---- Koerper
    def wurzel(s,j):
        g=lambda n: float(s.C[n][j,0]); c=T_(0,0,1.); R=Matrix.Rotation(rad(g('yaw')),4,'Z')@Matrix.Rotation(rad(g('roll')),4,'Y')@Matrix.Rotation(rad(g('flip')),4,'X'); M=T_(g('x'),g('y'),g('z'))@c@R@c.inverted(); w=g('anker')
        if w>.001:   # steht auf dem Ungeheuer: Lage im Kopfraum
            Q=s.mon(s.t[j]); Rm=Q.to_3x3().normalized().to_4x4(); L=Vector(s.C['mo'][j]); N=T_(*(Q@L))@Rm@c@R@c.inverted()@T_(0,0,0); a,b=M.to_quaternion(),N.to_quaternion(); q=a.slerp(b,w); t=M.translation.lerp(N.translation,w); M=T_(*t)@q.to_matrix().to_4x4()
        return M
    def rumpf(s,p,j):
        g=lambda n: float(s.C[n][j,0]); p.reset(); p.loc=V(g('px')/2,g('py')/2,-g('drop')); p.calc()
        def r(n,ax,w): p.rot(n,p.D[p.b[n]['par']]@ax if p.b[n]['par'] else ax,w)
        r('pelvis',Z,g('byaw')); p.rot('pelvis',p.D['pelvis']@X,g('bx')); p.rot('pelvis',p.D['pelvis']@Y,g('by'))
        for n,a,b,c in(('spine_01',.42,.22,.35),('spine_02',.33,.34,.35),('spine_03',.25,.44,.30)): r(n,X,a*g('lean')); r(n,Z,b*g('dreh')); r(n,Y,c*g('seit'))
        D,o,r0=p.D['spine_03'],p.P['spine_03'],p.b['spine_03']['h']; return (lambda v:o+D@(Vector(v)-r0)),D
    def beine(s,p,j,M):
        g=lambda n: float(s.C[n][j,0]); lu=g('luft'); Mi=M.inverted(); Z_={}; yw=g('yaw')
        for q in 'lr':
            x,y,h,w,pi=s.fuss[q][j]; W=Mi@V(x,y,s.boden(x,y)+.026+.082+h) if lu<.999 else V(0,0,0); A=Vector(s.C['f'+q][j]); Z_[q]=(W.lerp(A,lu),pi*(1-lu)+g(f'f{q}p')*lu,((w-yw+180)%360-180)*(1-lu)+g(f'f{q}y')*lu)
        if lu<.6:   # Becken so weit senken, dass beide Fuesse stehen koennen
            for _ in range(3):
                n=0.
                for q in 'lr':
                    if s.fuss[q][j][2]>.06: continue
                    H=p.P['thigh_'+q]; LL=s.bein*.985; d=Z_[q][0]-H; hz=min(math.hypot(d.x,d.y),LL*.9); mx=math.sqrt(LL*LL-hz*hz); n=max(n,-d.z-mx)
                if n<.002: break
                p.loc.z-=n/2*(1-lu); p.calc()
        for q in 'lr':
            sx=1 if q=='l' else -1; f,pi,w=Z_[q]; a=rad(w*.6); po=V(sx*.22+math.sin(a),-math.cos(a),.05); p.foot(q,f,po,pi,w)
    def kopf(s,p,j,M):
        if s.kd is None: return
        d=Vector(s.kd[j]); D=p.D['spine_03']; f=D@V(0,-1,0); q=f.rotation_difference(D@d); ax,an=q.to_axis_angle()
        if abs(an)>1e-4: p.rot('neck_01',ax,math.degrees(an)*.42); p.rot('head',ax,math.degrees(an)*.58)
    def kopfwunsch(s,j,M,D,ho):
        """Blickrichtung im Brustraum: zum Gegner (blick=1) oder nach vorn"""
        w=float(s.C['blick'][j,0]); D4=(M.to_3x3().normalized()@D); z=(s.ziel(s.t[j])-(M@ho)).normalized(); l=D4.inverted()@z; v=V(math.sin(rad(float(s.C['bseit'][j,0]))),-1,math.tan(rad(float(s.C['bhoch'][j,0])))).normalized(); f=V(0,-1,0); a=f.angle(l,0.); mx=rad(62)
        if a>mx: l=f.slerp(l,mx/a) if a<math.pi-.05 else f
        return (v*(1-w)+l*w).normalized()
    def arm(s,p,q,o,ax,voll,pol=None):
        sx=1 if q=='l' else -1; n=('upperarm_'+q,'lowerarm_'+q); D=p.D['spine_03']; S=p.P[n[0]]; lo=D.inverted()@(o-S); hoch=max(0.,min(1.,(lo.z+.05)/.45)); vor=max(-1.,min(1.,-lo.y/.55))
        p.rot('clavicle_'+q,D@Y,-sx*(3+20*hoch)); p.rot('clavicle_'+q,D@Z,-sx*(10*vor+8*max(0,-lo.x*sx)/.3)); S=p.P[n[0]]
        po=D@(V(sx*.75,.45,-.85)*(1-hoch)+V(sx*1.,-.15,-.05)*hoch) if pol is None or Vector(pol).length<.05 else D@Vector(pol)
        f=(o-S).normalized()
        for _ in range(3):
            a=ax.normalized(); w=a.angle(f,1.5); lim=rad(42)
            if w<lim: a=f.slerp(a,lim/w) if w>.02 else a
            elif w>math.pi-lim: a=(-f).slerp(a,lim/(math.pi-w)) if w<math.pi-.02 else a
            h=p.wrist_for(q,o,a,f); p.ik(*n,h,po); f=(p.tail(n[1])-p.P[n[1]]).normalized()
        p.hand(q,a,f)
        if voll:   # Unterarm dreht mit der Hand
            R=p.D['hand_'+q]@p.D[n[1]].inverted(); qd=R.to_quaternion(); tw=2*math.atan2(Vector((qd.x,qd.y,qd.z)).dot(f),qd.w); tw=(tw+math.pi)%(2*math.pi)-math.pi; Dh=p.D['hand_'+q].copy(); p.own[n[1]]=Matrix.Rotation(tw*.55,3,f)@p.own[n[1]]; p.upd(n[1]); p.own['hand_'+q]=Dh@p.D[n[1]].inverted(); p.upd('hand_'+q); p.curl(q,(70,84,52),(24,34,38))
        G,_,_=p.grip(q); return G,a
    def pose(s,p,j,voll=True):
        M=s.wurzel(j); Tc,D=s.rumpf(p,j); s.beine(p,j,M); Tc,D=(lambda v,o=p.P['spine_03'],D=p.D['spine_03'],r=p.b['spine_03']['h']:o+D@(Vector(v)-r)),p.D['spine_03']; s.kopf(p,j,M); A={}
        for q in 'rl': o=Tc(s.C[q+'o'][j]); A[q]=s.arm(p,q,o,D@Vector(s.C[q+'a'][j]),voll,s.C[q+'e'][j])
        return M,D,A
    def rechne(s,p):
        """1. Durchgang: Blick und Drehung der Klingen"""
        s.bein=sum((p.b[a]['t']-p.b[a]['h']).length for a in('thigh_l','calf_l')); s.tritte(); s.kd=None; n=s.n; kd=np.zeros((n,3)); G={q:np.zeros((n,3)) for q in 'rl'}; A={q:np.zeros((n,3)) for q in 'rl'}; N={q:np.zeros((n,3)) for q in 'rl'}; s.rig=np.zeros((n,4,4)); s.kopfort=np.zeros((n,3))
        for j in range(n):
            M,D,a=s.pose(p,j,False); kd[j]=s.kopfwunsch(j,M,D,p.P['head']); R=M.to_3x3(); s.rig[j]=np.array(M); s.kopfort[j]=M@(p.P['head']+V(0,-.05,.10))
            for q in 'rl': G[q][j]=M@a[q][0]; A[q][j]=(R@a[q][1]).normalized(); N[q][j]=R@(D@Vector(s.C[q+'n'][j]))
        s.kd=einheit(feder(kd,5.5,.85)); s.G,s.A=G,A; s.N={}
        for q in 'rl':
            m=G[q]+A[q]*.85; v=np.gradient(m,DT,axis=0); v-=A[q]*(v*A[q]).sum(1)[:,None]; sp=np.linalg.norm(v,axis=1); nv=einheit(np.cross(A[q],v)); nr=einheit(N[q]-A[q]*(N[q]*A[q]).sum(1)[:,None]); o=np.zeros((n,3)); c=nr[0]
            for j in range(n):
                w=np.clip((sp[j]-5)/9,0,1); a=nv[j]*np.sign(nv[j]@c or 1.); b=nr[j]*np.sign(nr[j]@c or 1.); z=a*w+b*(1-w); z/=np.linalg.norm(z)+1e-9; c=c+(z-c)*(1-math.exp(-DT*(16+20*w))); c=c-A[q][j]*(c@A[q][j]); c/=np.linalg.norm(c)+1e-9; o[j]=c
            s.N[q]=o
    MERK=('t','n','bein','P','fuss','kd','G','A','N','rig','kopfort','C')
    def sichern(s,f): import pickle; pickle.dump({k:getattr(s,k) for k in s.MERK},open(f,'wb'))
    def laden(s,f): import pickle; s.__dict__.update(pickle.load(open(f,'rb')))
    def film(s,F):
        """gleiche Bewegung, aber genau zu den Zeiten der Filmbilder"""
        import copy; o=copy.copy(s); x=np.clip(np.asarray(F)*HZ,0,s.n-1.001); j=x.astype(int); u=x-j
        def ip(a): w=u.reshape((-1,)+(1,)*(a.ndim-1)); return a[j]*(1-w)+a[j+1]*w
        o.C={k:ip(v) for k,v in s.C.items()}; o.fuss={q:ip(v) for q,v in s.fuss.items()}; o.kd=einheit(ip(s.kd)); o.G={q:ip(v) for q,v in s.G.items()}; o.A={q:einheit(ip(v)) for q,v in s.A.items()}; o.N={q:einheit(ip(v)) for q,v in s.N.items()}; o.t=np.asarray(F,float); o.n=len(F); return o
    def klinge(s,q,j): return weapon_matrix(Vector(s.G[q][j]),Vector(s.A[q][j]),Vector(s.N[q][j]),0.)
    def klinge_t(s,q,t):
        """Klinge zu beliebiger Handlungszeit (zwischen den Rasterpunkten gemischt)"""
        x=np.clip(t*HZ,0,s.n-1.001); j=int(x); u=x-j; m=lambda a: Vector(a[j]*(1-u)+a[j+1]*u); return weapon_matrix(m(s.G[q]),m(s.A[q]),m(s.N[q]),0.)
def zeit(tempo,dauer,fps=30):
    """tempo: [(Handlungszeit, Geschwindigkeit)] -> Handlungszeit je Filmbild"""
    K=Kanal(tempo); t=np.arange(int(dauer*2000)+1)/2000.; r=np.maximum(K(t)[:,0],.02); T=np.concatenate([[0],np.cumsum(1/r[:-1]/2000.)]); n=int(T[-1]*fps); return np.interp(np.arange(n)/fps,T,t),(lambda x:np.interp(x,t,T))
def raffen(F,a,b,n):
    """Eine ruhige Stelle straffen: Filmbilder a..b in nur n Bildern, weich schneller und wieder langsamer. -> Handlungszeit je neuem Bild, altes Bild je neuem Bild"""
    j=np.arange(n)+.5; w=np.minimum(1,np.minimum(j/6,(n-j)/9)); w=w*w*(3-2*w); r=(b-a-n)/w.sum(); x=np.concatenate([np.arange(a),a+np.concatenate([[0],np.cumsum(1+r*w)])[:-1],np.arange(b,len(F))]).astype(float); return np.interp(x,np.arange(len(F)),F),x
