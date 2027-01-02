"""Ablauf „Schwert“ ohne Blender-Szene: Bahn der Klinge, Schritte, Kette (Seil mit Boden und Fuss darauf). Alle Zeiten Skriptzeit.  s_tanz.py sim"""
import bpy,math,os,sys,json,numpy as np; from mathutils import Vector,Matrix; from scipy.interpolate import PchipInterpolator as PC
from s_text import TEXT,WARP,st,ft,LANG,DAUER,WD
def V(*a): return Vector(a)
rad=math.radians; FPS=30; NB=int(round(LANG*FPS)); KF=WD+'/s_kette.npz'
ez=lambda x:(lambda q:q*q*(3-2*q))(min(1.,max(0.,x)))
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
def ruhe(t,q): return sum(a*math.sin(t*w+q*p) for a,w,p in((.55,1.35,1.),(.28,2.9,2.3),(.17,5.3,3.7)))
class Kurve:
    def __init__(s,K): z=[k[0] for k in K]; s.a,s.b=z[0],z[-1]; s.f=PC(z,np.array([np.r_[tuple(np.atleast_1d(np.array(x,float)).ravel() for x in k[1:])] for k in K]),axis=0)
    def __call__(s,t): return s.f(min(s.b,max(s.a,t)))
# ---------------------------------------------------------------- Mondklinge: Griffmitte, Neigung th (Spitze zu +x), ph (Spitze zum Zuschauer)
P1=(0.,.03); P2=(-.66,.30); HG=.92
G9=9.81; T0=15.60; Z0=1.78; V0=3.55; TL=(V0+math.sqrt(V0*V0+2*G9*(Z0-HG)))/G9; LAND=T0+TL
def _flug(t): u=t-T0; return Z0+V0*u-.5*G9*u*u
KL=[(-.10,*P1,1.95,0,0),(-.05,*P1,1.62,0,0),(0.,*P1,1.24,0,0),(.045,*P1,.90,0,0),(.10,*P1,.935,0,0),(.18,*P1,HG,0,0),(12.9,*P1,HG,0,0),(14.3,*P1,HG,0,0),(14.9,*P1,HG-.012,0,0),(15.34,*P1,HG-.02,0,0),(15.44,.0,.05,1.12,0,0),(T0,.0,.05,Z0,0,0)]
KL+=[(T0+TL*q,*P1,_flug(T0+TL*q),360*(q**1.0),0) for q in np.linspace(.08,.96,12)]
KL+=[(LAND,*P1,HG,360,0),(LAND+.05,*P1,HG-.03,360,0),(LAND+.14,*P1,HG+.008,360,0),(LAND+.24,*P1,HG,360,0),(24.9,*P1,HG,360,0),(25.3,*P1,HG+.01,360,0),(26.05,*P1,1.03,360,0),(26.42,*P1,1.075,360,0),(26.50,*P1,1.082,360,0),(26.58,*P1,1.070,360,0),(27.0,*P1,1.078,361.,0),(27.35,*P1,1.068,359.2,0),(27.7,*P1,1.079,361.2,0),(28.05,*P1,1.066,359.,0),(28.4,*P1,1.075,360.5,0),(29.2,*P1,1.03,360,0),(30.2,*P1,1.00,360,0),(38.9,*P1,1.00,360,0),(39.02,*P1,1.076,360,0),(39.14,*P1,1.02,360,0),(39.26,*P1,1.077,360,0),(39.38,*P1,1.03,360,0),(39.52,*P1,1.078,360,0),(40.2,*P1,1.076,360,0),(45.4,*P1,1.074,360,0),(47.9,*P1,1.055,360,0),(49.15,*P1,1.05,360,0),
 (49.40,.0,.0,1.18,361,0),(49.62,.02,-.05,1.29,372,0),(49.95,.04,-.09,1.28,405,0),(50.35,.02,-.11,1.20,468,0),(50.72,-.03,-.10,1.145,534,0),(50.95,-.04,-.10,1.165,546,0),(51.25,-.035,-.10,1.150,539,0),(51.6,-.05,-.08,1.155,544,0),(51.95,-.22,.02,1.185,590,0),(52.22,-.52,.20,1.275,668,0),(52.40,-.645,.285,1.315,702,0),(52.50,*P2,1.22,717,0),(52.62,*P2,.93,720,0),(52.70,*P2,HG,720,0),(55.5,*P2,HG,720,0),(56.15,*P2,HG+.03,720,0),(56.42,*P2,HG+.035,720,0),(56.55,*P2,HG-.12,720,0),(56.68,*P2,HG-.10,720,0),(57.25,*P2,HG-.09,720,0),(57.38,*P2,HG-.24,720,0),(57.5,*P2,HG-.22,720,0),(58.1,*P2,HG-.21,720,0),(58.25,*P2,.55,720,0),(58.4,*P2,.56,720,0),(64.35,*P2,.56,720,0),(64.9,*P2,.62,720,0),(65.4,*P2,.78,719,0),(65.9,*P2,1.00,721,0),(66.4,*P2,1.26,720,0),(66.85,-.55,.28,1.56,720,0),(67.25,-.22,.15,1.77,720,0),(67.6,-.02,.09,1.85,720,0),(67.78,0.,.08,1.86,720,0),(67.90,*P1,1.79,720,0),(67.95,*P1,1.58,720,0),(68.,*P1,1.24,720,0),(68.05,*P1,.9,720,0)]
_KL=Kurve(KL)
ZITTER=((26.5,28.4,.006,2.0),(38.9,39.5,.003,.5),(56.45,58.3,.008,1.5),(64.5,66.5,.007,1.2))
def klinge_ro(t):
    k=_KL(t); o=V(*k[:3]); a=k[3]
    for a0,b0,d,w in ZITTER: q=an_aus(t,a0,a0+.2,b0-.2,b0); o.z+=q*d*.5*math.sin(t*47); o.x+=q*d*math.sin(t*53+1); a+=q*w*math.sin(t*49+2)
    return o,a
def klinge_M(t):
    """Weltmatrix der Mondklinge (Griffmitte im Ursprung, +z zur Spitze) und Achse Richtung Knauf"""
    o,a=klinge_ro(t); R=Matrix.Rotation(rad(-a),3,'Y'); ax=R@V(0,0,-1); y=R@V(0,1,0); x=y.cross(ax); M=Matrix((x,y,ax)).transposed().to_4x4(); M.translation=o; return M
S1=V(-1.82,.62,HG+.02); SN=V(.16,1,0).normalized()
def sonne_M(): z=V(.05,0,-1).normalized(); y=(SN-z*SN.dot(z)).normalized(); x=y.cross(z); M=Matrix((x,y,z)).transposed().to_4x4(); M.translation=S1; return M
OESE=V(0,0,-.4675)
# ---------------------------------------------------------------- Kette
NK=92; LG=3.62; DL=LG/(NK-1); GA=np.arange(NK)*DL+1e-9; GB=(NK-1-np.arange(NK))*DL+1e-9
T_AUF,T_AB=26.30,48.75          # Fuss des Richters auf der Kette
def sim(fuss=None):
    """fuss: (Glied, x, y) oder None; je Filmbild 8 Schritte"""
    a=lambda t: np.array(klinge_M(t)@OESE); b=np.array(sonne_M()@OESE); t=np.linspace(0,1,NK)[:,None]; A=a(12.); x=A*(1-t)+b*t+np.array([0,-.30,-.9])*(4*t*(1-t)); x[:,2]=np.maximum(x[:,2],.02); v=np.zeros_like(x); OUT=[]; n=8; dt=1/(FPS*n)
    def schritt(x,v,P,pin,zeit):
        y=x+v*.988+np.array([0,0,-9.81*dt*dt]); M=klinge_M(zeit); o=np.array(M.translation); ax=np.array(M.to_3x3()@V(0,0,1))
        for it in range(30):
            for k in(0,1):
                d=y[k+1::2]-y[k:-1:2]; e=np.linalg.norm(d,axis=1)[:,None]+1e-9; c=d*(1-DL/e)*.5; c=np.where(e>DL,c,c*.15); y[k:-1:2]+=c; y[k+1::2]-=c
            y[0]=P; y[-1]=b
            if pin is not None: y[fuss[0]]=pin
            if it%4==0 or it>21:
                for Q,g in((P,GA),(b,GB))+(((pin,np.abs(np.arange(NK)-fuss[0])*DL+1e-9),) if pin is not None else ()): e_=y-Q; l_=np.linalg.norm(e_,axis=1); m=l_>g; y[m]=Q+e_[m]*(g[m]/l_[m])[:,None]
        # Griff und Haende: Zylinder um den Griff
        s=(y-o)@ax; q=y-(o+s[:,None]*ax); r=np.linalg.norm(q,axis=1); m=(s>-.40)&(s<.26)&(r<.105)&(np.arange(NK)>2); q[:,1]-=1e-4; y[m]+=(q[m]/np.maximum(r[m],1e-5)[:,None])*(.105-r[m])[:,None]
        # Sonnenklinge steht im Weg
        s2=y-np.array(S1); r2=np.hypot(s2[:,0],s2[:,1]); m=(s2[:,2]<.40)&(s2[:,2]>-.25)&(r2<.07)&(np.arange(NK)<NK-3); y[m,:2]+=(s2[m,:2]/np.maximum(r2[m],1e-5)[:,None])*(.07-r2[m])[:,None]
        bo=y[:,2]<.016; y[bo,2]=.016; w=y-x; w[bo,:2]*=.35; w[bo,2]=np.maximum(w[bo,2],0); l=np.linalg.norm(w,axis=1)[:,None]; w*=np.minimum(1,.10/np.maximum(l,1e-9)); return y,w
    for k in range(700): x,v=schritt(x,v,a(12.),None,12.)
    R=[x.copy()]
    for rd in range(2):                       # zweite Runde beginnt mit dem Ende der ersten: nahtlos
        OUT=[]
        for i in range(NB):
            t0,t1=st(max(0,(i-1))/FPS),st(i/FPS)
            for k in range(n):
                z=t0+(t1-t0)*(k+1)/n if i else 0.; pin=None
                if fuss and T_AUF-.12<z<T_AB: q=ez((z-T_AUF+.12)/.12); pin=x[fuss[0]]*(1-q)+np.array([fuss[1],fuss[2],.016])*q
                x,v=schritt(x,v,a(z),pin,z)
            OUT.append(x.astype(np.float32).copy())
        if fuss is None: break
    return np.array(OUT)
KT=dict(np.load(KF)) if os.path.exists(KF) else None
FUSS=(float(KT['fuss'][1]),float(KT['fuss'][2])) if KT else (-.72,.36)
def kette(t):
    i=max(0.,min(NB-1.001,ft(t)*FPS)); k=int(i); q=i-k; X=KT['x']; return X[k]*(1-q)+X[k+1]*q if k+1<len(X) else X[k]
# ---------------------------------------------------------------- Schritte
class Geher:
    """Fuesse: stehen fest, heben ab, setzen auf. Wurzel folgt weich der Mitte der Fuesse"""
    def __init__(s,x,y,yaw,breite,aus=12.): s.b=breite; s.aus=aus; s.S={q:[] for q in 'lr'}; s.p0={q:s.stand(x,y,yaw,q) for q in 'lr'}; s.p=dict(s.p0); s.W=[(-9.,x,y,yaw)]
    def stand(s,x,y,yaw,q): k=1 if q=='l' else -1; a=rad(yaw); return (x+k*s.b*math.cos(a),y+k*s.b*math.sin(a),yaw+k*s.aus)
    def schritt(s,q,a,b,ziel,hoch=.055): s.S[q].append((a,b,s.p[q],ziel,hoch)); s.p[q]=ziel; L_,R_=s.p['l'],s.p['r']; s.W.append((b,(L_[0]+R_[0])/2,(L_[1]+R_[1])/2,(L_[2]+R_[2])/2)); return s
    def zu(s,a,b,P,yaw,n=None,lang=.55,erst=None,hoch=.055):
        """geht durch die Punkte P und steht am Ende mit Blick yaw"""
        x0,y0,w0=s.W[-1][1:]; Q=[(x0,y0)]+list(P); D=np.r_[0,np.cumsum([math.dist(p,q) for p,q in zip(Q,Q[1:])])]; L=D[-1]; n=n or max(2,int(math.ceil(L/lang))+1); f=lambda u:(float(np.interp(u*L,D,[p[0] for p in Q])),float(np.interp(u*L,D,[p[1] for p in Q])))
        x1,y1=Q[-1]
        if erst is None: k=math.cos(rad(w0))*(x1-x0)+math.sin(rad(w0))*(y1-y0); erst='l' if k>0 else 'r'
        T=(b-a)/n; s.W.append((a,x0,y0,w0)); q=erst
        for i in range(n):
            e=i>=n-2; u=(i+1)/n
            if e: z=s.stand(x1,y1,yaw,q)
            else:
                u=(i+1)/(n-1); p=f(min(1,u)); p2=f(min(1,u+.05)); p1=f(max(0,u-.05)); h=math.degrees(math.atan2(p2[0]-p1[0],-(p2[1]-p1[1]))); w=h if L>.9 else w0+(yaw-w0)*u; w=w0+((w-w0+180)%360-180) if i==0 else w; wz=yaw if u>.75 else w; w=w+((wz-w+180)%360-180)*.5*(u>.75); z=s.stand(p[0],p[1],w,q); z=(z[0]*.75+p[0]*.25,z[1]*.75+p[1]*.25,z[2])
            v=s.p[q][2]; z=(z[0],z[1],v+((z[2]-v+180)%360-180)); s.S[q].append((a+T*i+.02*T,a+T*(i+1)-.02*T,s.p[q],z,hoch)); s.p[q]=z; l,r=s.p['l'],s.p['r']
            s.W.append((a+T*(i+1),(l[0]+r[0])/2,(l[1]+r[1])/2,(l[2]+r[2])/2)); q='r' if q=='l' else 'l'
        return s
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
# ---------------------------------------------------------------- Wege aller Figuren
GH=Geher(0,.55,0,.17).zu(4.5,5.5,[(.62,.66)],-22,n=3).zu(8.7,9.7,[(1.06,.86)],-30,n=3).zu(33.9,35.0,[(.74,.56)],-90,n=3).schritt('l',52.2,52.6,(.72,.42,-76)).zu(53.0,53.9,[(.66,.58)],-88,n=2).zu(63.1,64.2,[(-.12,.34)],-90,n=3).schritt('r',66.45,66.8,(-.17,.60,-14),.07).schritt('l',66.85,67.25,(.17,.55,12),.07).fertig()
GR=Geher(-1.36,1.28,46,.105).zu(8.8,9.5,[(-1.22,1.08)],78,n=2).zu(12.2,13.0,[(-1.24,1.06)],42,n=2).schritt('l',25.55,26.0,(-1.02,.92,66)).schritt('r',25.95,T_AUF,(FUSS[0]-.152*math.sin(rad(28)),FUSS[1]+.152*math.cos(rad(28)),28),.10).schritt('r',48.45,49.0,(-1.20,.86,40),.09).zu(49.05,49.9,[(-1.30,1.16)],44,n=2).zu(54.35,55.35,[(-.74,.84)],8,n=3).fertig()
GB=Geher(-.25,2.05,0,.16).zu(12.0,13.5,[(-.02,1.2),(0,.66)],0,n=5,hoch=.07).schritt('r',15.50,15.74,(-.24,1.02,-14),.10).schritt('l',15.72,15.94,(.10,1.36,14),.10).schritt('r',15.92,16.14,(-.42,1.74,-16),.10).schritt('l',16.10,16.34,(-.06,1.84,16),.12).fertig()
GM=Geher(1.66,1.06,-14,.062).zu(20.75,22.9,[(1.16,1.34),(.52,.98),(0.,.44)],0,lang=.30,hoch=.05)
for q,a,b,z in(('l',26.9,27.15,(.085,.30,16)),('r',27.35,27.6,(-.085,.30,-16)),('l',28.9,29.15,(.07,.43,12)),('r',29.2,29.45,(-.07,.43,-12))): GM.schritt(q,a,b,z,.03)
GM=GM.zu(51.45,52.3,[(-.40,.60),(-.60,.72)],-4,n=4,hoch=.05).zu(52.95,53.9,[(-.20,.88),(.24,1.02)],-50,n=5,hoch=.05).zu(56.5,57.0,[(.36,1.10)],-52,n=2).zu(60.7,61.3,[(.36,1.06)],22,n=2).zu(63.2,63.9,[(.52,1.16)],-50,n=2).fertig()
if __name__=='__main__' and sys.argv[1:]==['sim']:
    import time; t0=time.time(); A=sim(None); i=int(round(ft(25.0)*FPS)); x=A[i]; L_=math.sqrt((1.076+.4675)**2); print('Boden ab Glied',np.where(x[:,2]<.03)[0][:3],[tuple(x[k].round(2)) for k in(30,36,40,44,48,54,60)])
    # Glied so waehlen, dass die Kette bei Griffhoehe 1.078 gerade straff ist
    ob=np.array([0,.03,1.078+.4675]); best=min(range(30,70),key=lambda k: abs(np.linalg.norm(x[k]*[1,1,0]+[0,0,.016]-ob)-k*DL*.997)); f=(best,float(x[best,0]),float(x[best,1])); print('FUSS',f,'Laenge',best*DL,'Strecke',np.linalg.norm(x[best]-ob)); B=sim(f); np.savez(KF,x=B,fuss=np.array(f)); print('KETTE',B.shape,time.time()-t0,'s; Sprung Ende/Anfang',np.abs(B[-1]-B[0]).max())
    d=np.linalg.norm(np.diff(B,axis=1),axis=2); print('Glied min/max',d.min()/DL,d.max()/DL,[(round(st(i/FPS),2),int(d[i].argmax()),round(float(d[i].max()/DL),2)) for i in np.where(d.max(1)>1.12*DL)[0][::4]],'Tempo max m/Bild',np.abs(np.diff(B,axis=0)).max())
