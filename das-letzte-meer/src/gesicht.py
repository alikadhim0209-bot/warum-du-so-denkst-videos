"""Gezeichnetes Anime-Gesicht: Augen, Brauen, Mund, Narben als 2D-Zeichnung, die auf den 3D-Kopf projiziert wird.
Masse in Kopfhoehen, x>0 = seine linke Seite, z=0 Kinn"""
import numpy as np, cv2, math
from scipy.interpolate import PchipInterpolator as PC
PX=2600; X0,X1,Z0,Z1=-.36,.36,-.03,.72; BW,BH=int((X1-X0)*PX),int((Z1-Z0)*PX)
def rgb(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in(0,2,4)],np.float32)
class Blatt:
    def __init__(s): s.c=np.zeros((BH,BW,3),np.float32); s.a=np.zeros((BH,BW),np.float32)
    @staticmethod
    def maske(P,blur=0):
        P=np.asarray(P,float); q=np.stack([(P[:,0]-X0)*PX,(Z1-P[:,1])*PX],1); pad=int(blur*PX*3)+4
        x0,y0=np.floor(q.min(0)).astype(int)-pad; x1,y1=np.ceil(q.max(0)).astype(int)+pad; x0,y0=max(0,x0),max(0,y0); x1,y1=min(BW,x1),min(BH,y1)
        if x1<=x0 or y1<=y0: return None
        S=2; m=np.zeros(((y1-y0)*S,(x1-x0)*S),np.uint8); cv2.fillPoly(m,[np.round((q-[x0,y0])*S*16).astype(np.int32)],255,cv2.LINE_AA,4)
        m=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).astype(np.float32)/255
        if blur: m=cv2.GaussianBlur(m,(0,0),blur*PX)
        return (slice(y0,y1),slice(x0,x1)),m
    def auf(s,r,m,col):
        if isinstance(col,str): col=rgb(col)
        a0=s.a[r]; a=m+a0*(1-m); s.c[r]=np.where(a[...,None]>1e-5,(col*m[...,None]+s.c[r]*(a0*(1-m))[...,None])/np.maximum(a,1e-5)[...,None],s.c[r]); s.a[r]=a
    def poly(s,P,col,alpha=1,blur=0,clip=None):
        k=s.maske(P,blur)
        if k is None: return
        r,m=k; m=m*alpha
        if clip is not None: m=m*clip[r]
        s.auf(r,m,col)
    def strich(s,P,w,col='#1a0e14',alpha=1,clip=None,blur=0): s.poly(band(P,w),col,alpha,blur,clip)
def band(P,w):
    """Linie mit wechselnder Breite; w: Zahl, Liste oder (oben,unten)-Paar"""
    P=np.asarray(P,float); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([-T[:,1],T[:,0]],1); w=np.broadcast_to(np.asarray(w,float),(len(P),))[:,None]
    return np.concatenate([P+N*w/2,(P-N*w/2)[::-1]])
def weich(K,n=60):
    K=np.asarray(K,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]; from scipy.interpolate import CubicSpline
    t=np.linspace(0,d[-1],n); return CubicSpline(d,K,axis=0)(t) if len(K)>2 else np.stack([np.interp(t,d,K[:,k]) for k in(0,1)],1)
def ell(cx,cz,rx,rz,n=80): a=np.linspace(0,2*np.pi,n,endpoint=False); return np.stack([cx+rx*np.cos(a),cz+rz*np.sin(a)],1)
def anschwell(n,a=.15,b=.15,m=1.0,lo=.1): t=np.linspace(0,1,n); return m*(lo+(1-lo)*np.clip(np.minimum(t/a if a else 1,(1-t)/b if b else 1),0,1)**.8)
AUGE=dict(xi=.062,xo=.232,zi=.418,zo=.436,hu=.046,hl=.020,
 U={0:0,.08:.42,.24:.86,.42:1.0,.66:.92,.86:.60,1:0},D={0:0,.12:.40,.35:.80,.60:1,.82:.78,1:0},
 wimper=.0125,ecke=.016,falte=.017,unten=.0045,iris=(.032,.039),ix=.50,iz=.004,farbe=('#0b3b46','#18a7a6','#9ff7e6'),pupille=.40,weiss='#f3efec',licht=1.0,schatten=.45,spitzen=1)
BRAUE=dict(P=((.040,.462),(.105,.500),(.175,.521),(.255,.497)),d=.030,farbe='#1c1620',zacken=4)
MUND=dict(P=((-.066,.150),(-.03,.1535),(0,.1515),(.03,.1535),(.066,.150)),d=.0062,offen=0,lippe=.5)
LINIE='#1b0f16'
def lid(A,o=1.0,hoch=0.0,n=80):
    t=np.linspace(0,1,n); x=A['xi']+(A['xo']-A['xi'])*t; b=A['zi']+(A['zo']-A['zi'])*t
    L=b-A['hl']*curve(A['D'])(t)*(1-hoch); U=b+A['hu']*curve(A['U'])(t); C=b-A['hl']*curve(A['D'])(t)*.75; return t,x,C+(U-C)*o,L
def curve(d): k=sorted(d); return PC(k,[d[i] for i in k])
def auge(F,E,loch,A,q,o=1.0,hoch=0.0,blick=(0,0)):
    """F: Linien auf der Haut, E: Augapfel-Blatt (Alpha = Iris), loch: Oeffnung"""
    t,x,U,L=lid(A,o,hoch); M=lambda P: np.stack([np.asarray(P)[:,0]*q,np.asarray(P)[:,1]],1); auf=np.stack([x,U],1); ab=np.stack([x,L],1); w=A['xo']-A['xi']
    if o>.12:
        r,m=Blatt.maske(M(np.concatenate([auf,ab[::-1]]))); loch[r]=np.maximum(loch[r],m)
    # Augapfel
    zu_=min(.33,min(A['zi'],A['zo'])-A['hl']-.02); big=[(A['xi']-.03,zu_),(A['xo']+.04,zu_),(A['xo']+.04,.54),(A['xi']-.03,.54)]; E.poly(M(big),A['weiss'])
    to=np.concatenate([auf+[0,.03],(auf-np.stack([0*t,A['hu']*(.16+.30*np.sin(np.pi*t))],1))[::-1]]); 
    cx=A['xi']+w*A['ix']+blick[0]*q; cz=(A['zi']+A['zo'])/2+(A['hu']-A['hl'])/2+A['iz']+blick[1]; rx,rz=A['iris']; d,mi,h=A['farbe']; I=lambda k,dx=0,dz=0: ell(cx+dx,cz+dz,rx*k,rz*k)
    r,irm=Blatt.maske(M(I(1.0)))
    E.poly(M(I(1.0)),'#0a0a12'); E.poly(M(I(.90)),d); 
    # Verlauf: oben dunkel, unten hell
    y=np.linspace(Z1,Z0,BH)[:,None]; k=np.clip((cz+rz*.35-y)/(rz*1.25),0,1); clip=np.zeros((BH,BW),np.float32); rr,mm=Blatt.maske(M(I(.88))); clip[rr]=mm
    E.poly(M(I(.9)),mi,1,clip=clip*np.broadcast_to(np.clip(k*1.5,0,1),clip.shape)); E.poly(M(ell(cx,cz-rz*.52,rx*.62,rz*.34)),h,.9,.0035,clip)
    for i in range(18):   # Strahlen
        a=2*math.pi*i/18+.1; p0=(cx+rx*.45*math.cos(a),cz+rz*.45*math.sin(a)); p1=(cx+rx*.84*math.cos(a),cz+rz*.84*math.sin(a)); E.strich(M(weich([p0,p1],8)),[.0045*(1-j/7)+.0008 for j in range(8)],d,.55,clip)
    pu=A['pupille']
    if A.get('schlitz'): E.poly(M(ell(cx,cz,rx*.16,rz*.72)),'#05060a')
    else: E.poly(M(I(pu)),'#05060a')
    E.poly(M(to),'#5b5570',A['schatten'],.0015); 
    if A['licht']:
        s=A['licht']; E.poly(M(ell(cx-q*rx*.40,cz+rz*.26,rx*.27*s,rz*.24*s)),'#ffffff'); E.poly(M(ell(cx+q*rx*.40,cz-rz*.42,rx*.12*s,rz*.11*s)),'#ffffff',.9)
    E.a[:]=np.where(E.a>0,1,0) if False else E.a
    if o>.12: 
        E_ir=np.zeros((BH,BW),np.float32); E_ir[r]=irm; E.iris=np.maximum(getattr(E,'iris',0),E_ir)
    # Lidschatten auf der Haut zwischen Falte und Wimper
    fa=auf+np.stack([0*t+.004*(t-.5),A['falte']*(.35+.65*np.sin(np.pi*np.clip(t*.9+.05,0,1)))*(1+.5*(1-o))],1)
    F.poly(M(np.concatenate([auf,fa[::-1]])),'#8f4f48',.38,.0012)
    i0,i1=int(.10*80),int(.97*80); F.strich(M(fa[i0:i1]),anschwell(i1-i0,.35,.3,.0040,.15),LINIE,.85)
    # Oberlid: dicke Wimpernlinie, aussen breiter
    d_=A['wimper']*(.30+.85*np.clip(t*1.25,0,1)**1.1)*(1-.35*np.clip((t-.86)/.14,0,1)); ob=auf+np.stack([.10*d_,d_],1); un=auf-np.stack([0*t,.0018+0*t],1)
    ec=np.array([[A['xo']+A['ecke']*.55,A['zo']+A['ecke']*.10+(A['wimper']*.2 if o>.5 else -.006)],[A['xo']+A['ecke']*1.25,A['zo']+A['ecke']*(.55 if o>.5 else -.25)]])
    F.poly(M(np.concatenate([[[A['xi']-.006,A['zi']-.006]],ob,[ec[1]],[ec[0]],un[::-1]])),LINIE)
    for j in range(A['spitzen']):
        u=.90-.075*j; i=int(u*79); p=ob[i]; F.poly(M([p+[-.010,-.003],p+[.010+.004*j,.010-.002*j],p+[.006,-.006]]),LINIE)
    # Unterlid
    i0=int(.30*80); d2=A['unten']*(.35+.65*np.linspace(0,1,80-i0)); F.strich(M(ab[i0:]-np.stack([0*t[i0:],d2/2],1)),d2,LINIE,.95); F.strich(M(ab[:i0+2]-[0,.0008]),.0018,'#5a2c2c',.8)
def braue(F,B,q,runter=0.0,hoch=0.0):
    P=np.array(B['P'],float); g=np.array([1,.55,.15,0])[:len(P)] if len(P)==4 else np.linspace(1,0,len(P)); P=P+np.stack([-.006*runter*g,(-.020*runter+.02*hoch)*g+.006],1); C=weich(P,60); t=np.linspace(0,1,60)
    w=B['d']*np.clip(.72+.55*t-1.27*np.clip((t-.42)/.58,0,1)**1.25,0.02,2)*np.clip(t/.03+.75,0,1); 
    T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.stack([-T[:,1],T[:,0]],1); up=C+N*(w*.5)[:,None]; dn=C-N*(w*.5)[:,None]; z=B['zacken']
    vorn=[]; 
    for j in range(z): f=(j+.5)/z; a=dn[0]+(up[0]-dn[0])*f; vorn+= [a+[-.006-.004*(j%2),.001],dn[0]+(up[0]-dn[0])*((j+1)/z)+[.004,0]]
    M=lambda P: np.stack([np.asarray(P)[:,0]*q,np.asarray(P)[:,1]],1); F.poly(M(np.concatenate([dn[::-1]]+([vorn] if vorn else [])+[up])),B['farbe'])
    if z:
        for u in (.18,.34,.52,.70): i=int(u*59); p=up[i]; F.poly(M([p-T[i]*.014-N[i]*.004,p+T[i]*.012+N[i]*.0065,p+T[i]*.006-N[i]*.006]),B['farbe'])
def mund(F,M):
    P=weich(M['P'],60); n=60; of=M['offen']
    if of:
        lo=np.stack([P[:,0]*.93,P[:,1]-of*np.sin(np.pi*np.linspace(0,1,n))**M.get('rund',.6)],1); po=np.concatenate([P,lo[::-1]]); F.poly(po,'#3a0d16')
        r,m=Blatt.maske(po); cl=np.zeros((BH,BW),np.float32); cl[r]=m; zt=M.get('zahn',.5)*of
        if M.get('zaehne','oben')=='beide':
            F.poly(po,'#f1ece6',1); mid=(P+lo)/2; F.strich(mid,.0022,'#7d6a70',.9,cl)
            for u in np.linspace(.1,.9,9): i=int(u*(n-1)); F.strich(weich([P[i],lo[i]],6),.0016,'#9a8a90',.7,cl)
        else:
            F.poly(np.concatenate([P,(P-[0,zt])[::-1]]),'#f4efe9',1,0,cl); F.poly(ell(0,lo[:,1].min()-.004,.045,of*.42),'#b2434a',1,0,cl)
            if M.get('fang'): 
                for s in M['fang']: x=s*.040; i=int(np.argmin(abs(P[:,0]-x))); p=P[i]; F.poly([p+[-.010,-zt*.9],p+[.010,-zt*.9],p+[0,-zt-.016]],'#f4efe9',1,0,cl)
        F.strich(np.concatenate([lo]),anschwell(n,.2,.2,.0042),LINIE)
    F.strich(P,anschwell(n,.10,.10,M['d'],.35)*(1+.35*np.sin(np.linspace(0,3*np.pi,n))**2),LINIE)
    for s,p in((-1,P[0]),(1,P[-1])): F.strich(weich([p+[-s*.002,.004],p+[s*.005,.001],p+[s*.007,-.006]],14),anschwell(14,.4,.4,.0046),LINIE,.9)
    if M['lippe']: z=P[:,1].min()-of-.022; F.poly(np.concatenate([weich([(-.034,z+.002),(0,z-.002),(.034,z+.002)],20),weich([(.026,z-.006),(0,z-.012),(-.026,z-.006)],20)]),'#9a5148',M['lippe'],.0016)
# ---- Zutaten: Narben, Bart, Bemalung ----
def narbe(K,w=.0075,col='#a9473f',rand='#6a2430'):
    def f(F): P=weich(K,40); F.strich(P,anschwell(40,.25,.3,w*1.5),'#d99a80',.55,blur=.0012); F.strich(P,anschwell(40,.25,.3,w),col); F.strich(P+[w*.32,0],anschwell(40,.3,.3,w*.30),rand,.9)
    return f
def linien(L,w=.0036,col='#6a3036',alpha=.85,spiegel=True):
    def f(F):
        for K in L:
            for q in((1,-1) if spiegel else (1,)): P=weich(np.asarray(K,float)*[q,1],30); F.strich(P,anschwell(30,.35,.5,w),col,alpha)
    return f
def flaechen(L,col,alpha=1.0,spiegel=False,kontur=None,blur=0):
    def f(F):
        for K in L:
            for q in((1,-1) if spiegel else (1,)):
                P=np.asarray(K,float)*[q,1]; F.poly(P,col,alpha,blur)
                if kontur: F.strich(np.concatenate([P,P[:1]]),.0040,kontur)
    return f
def stoppeln(col='#3a2426',alpha=.32,n=2600,seed=2,dicht=1.0):
    def f(F):
        z=[(-.255,.30),(-.225,.27),(-.150,.200),(-.095,.198),(-.045,.212),(0,.206),(.045,.212),(.095,.198),(.150,.200),(.225,.27),(.255,.30),(.27,.12),(.10,-.02),(-.10,-.02),(-.27,.12)]; F.poly(z,col,alpha*.62,.010)
        r=np.random.RandomState(seed); m=np.zeros((BH,BW),np.float32); k=Blatt.maske(z); m[k[0]]=k[1]
        for x,y in zip(r.uniform(-.27,.27,n),r.uniform(-.02,.30,n)):
            i,j=int((Z1-y)*PX),int((x-X0)*PX)
            if 0<=i<BH and 0<=j<BW and m[i,j]>.5 and not(abs(x)<.062 and .125<y<.175): F.strich(np.array([(x,y),(x+r.uniform(-.002,.002),y-.0075)]),[.0024,.0008],col,alpha*1.7)
    return f
def welle(pts,w,col,alpha=1): 
    def f(F): F.strich(weich(pts,50),anschwell(50,.3,.5,w),col,alpha)
    return f
def male(sp,o=1.0,hoch=0.0,runter=0.0,blick=(0,0),mundart=None,brauehoch=0.0):
    """sp: Beschreibung des Gesichts. Ergebnis: Hautlinien RGBA, Augen RGBA (A=Iris), Loch"""
    F,E=Blatt(),Blatt(); loch=np.zeros((BH,BW),np.float32); oo=o if isinstance(o,(tuple,list)) else (o,o)
    for f in sp.get('vorher',()): f(F)
    for q,op in((1,oo[0]),(-1,oo[1])):
        A={**AUGE,**sp.get('auge',{}),**sp.get('auge_l' if q>0 else 'auge_r',{})}; ag=sp.get('augengroesse',1.16); A['hu']=A['hu']*ag; A['hl']=A['hl']*(1+(ag-1)*.8); A['iris']=(A['iris'][0]*(1+(ag-1)*.8),A['iris'][1]*ag)
        # Schatten zwischen Braue, Nase und Auge
        k=sp.get('hoehle',.45); 
        if k: P=np.array([(.026,.455),(.060,.470),(.150,.476),(.235,.462),(.215,.455),(.120,.452),(.070,.440),(.050,.418),(.038,.392),(.030,.420)]); P[:,0]*=q; F.poly(P,'#9a5a50',k,.0045)
        auge(F,E,loch,A,q,op,hoch,blick); 
        if sp.get('tief',0):   # Linie unter dem Auge
            P=weich([(A['xi']+.012,A['zi']-A['hl']-.018),(A['xi']+.055,A['zi']-A['hl']-.030),(A['xi']+.10,A['zi']-A['hl']-.030)],24); P[:,0]*=q; F.strich(P,anschwell(24,.3,.6,.0030),'#5a2c30',sp['tief'])
        braue(F,{**BRAUE,**sp.get('braue',{}),**sp.get('braue_l' if q>0 else 'braue_r',{})},q,runter,brauehoch)
    # Nase: Schatten darunter, zwei kurze Striche
    n=sp.get('nase',1.0)
    if n:
        F.poly(weich([(-.034,.243),(-.018,.250),(0,.246),(.018,.250),(.034,.243),(.018,.234),(0,.231),(-.018,.234),(-.034,.243)],60),'#8c463f',.75*n,.0022)
        for s in(1,-1): F.strich(np.array([1*s,1])*weich([(.012,.2435),(.022,.2475),(.032,.243)],16),anschwell(16,.4,.4,.0058),LINIE,.9*n); F.strich(np.array([1*s,1])*weich([(.037,.247),(.043,.257),(.041,.269)],16),anschwell(16,.4,.6,.0036),'#5a2c30',.75*n)
    mund(F,{**MUND,**sp.get('mund',{}),**(mundart or {})})
    for f in sp.get('nachher',()): f(F)
    ir=getattr(E,'iris',np.zeros((BH,BW),np.float32)); return F.c,F.a,E.c,ir,loch
if __name__=='__main__':
    sp={}; c,a,e,ir,l=male(sp); haut=rgb('#e2ab84'); im=haut*(1-a[...,None])+c*a[...,None]; im=im*(1-l[...,None])+e*l[...,None]; im=im*(1-a[...,None])+c*a[...,None]
    cv2.imwrite('../out/g.jpg',cv2.resize((im[...,::-1]*255).clip(0,255).astype(np.uint8),(936,975),interpolation=cv2.INTER_AREA))
