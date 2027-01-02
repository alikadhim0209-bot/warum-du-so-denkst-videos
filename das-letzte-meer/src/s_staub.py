"""Staub und Geisternebel fuer „Dieses Schwert findet jeden Moerder“: gezeichnete Wolken (Zeichentrick-Bollen), richtig im Raum verteilt, hinter Figuren verdeckt, zergehen von innen"""
import numpy as np,cv2,math
from s_tanz import P1,P2,LAND,DAUER,GB,GH,GR
SITZ=(-.34,2.42)
def _e():
    r=np.random.RandomState(9); E=[]
    def puff(t0,x,y,n,v,g,d,hoch=.5,art=0,breit=.12):
        for k in range(n):
            a=2*np.pi*(k+.6*r.rand())/n; q=v*(.5+.7*r.rand()); E.append((t0+.06*r.rand(),x+breit*math.cos(a),y+breit*.8*math.sin(a),.03,math.cos(a)*q,math.sin(a)*q*.7,hoch*r.rand()**1.5,g*(.6+.8*r.rand()),d*(.7+.6*r.rand()),r.randint(8),r.uniform(-25,25),art))
    for t0 in(-.04,DAUER-.04): puff(t0,*P1,18,2.1,.115,1.1,.45); puff(t0,*P1,12,1.1,.085,.9,1.3); puff(t0+.05,*P1,10,1.5,.07,1.2,.9)
    puff(15.43,*P1,9,.9,.07,.7,.9); puff(LAND,*P1,16,1.5,.085,.95); puff(16.69,*SITZ,22,1.7,.14,1.3,.45); puff(49.42,*P1,9,.8,.065,.8,.9); puff(52.62,*P2,14,1.2,.08,.9); puff(56.5,*P2,14,1.6,.09,1.0); puff(57.35,*P2,12,1.4,.085,.95); puff(58.2,*P2,18,1.8,.105,1.15); puff(66.45,*P2,13,1.1,.08,.95,.9)
    for G,g,n in((GB,.050,4),(GH,.032,2),(GR,.030,2)):
        for q in 'lr':
            for a,b,p0,p1,h in G.S[q]:
                if math.dist(p0[:2],p1[:2])>.06: puff(b,p1[0],p1[1],n,.35,g,.55,.12,breit=.05)
    def nebel(a,b,x,y,n,rad,g):
        for k in range(n): w=2*np.pi*r.rand(); q=rad*math.sqrt(r.rand()); t0=a+(b-a)*(k+.5*r.rand())/n; E.append((t0,x+q*math.cos(w),y-.25+q*.6*math.sin(w),.02,.10*math.cos(w),.05*math.sin(w),.30+.25*r.rand(),g*(.6+.8*r.rand()),1.1+.7*r.rand(),r.randint(8),r.uniform(-25,25),1))
    nebel(6.7,8.3,.30,-.10,12,.28,.13); nebel(56.2,60.0,*P2,64,.85,.22); nebel(64.3,66.9,*P2,56,.95,.24)
    return E
E_=_e(); N=320; _S={}
FARB=(((.76,.91,.985),(.62,.81,.93),(.47,.67,.82),(.33,.50,.67)),((.84,.97,.80),(.66,.80,.34),(.50,.55,.14),(.35,.35,.06)))      # BGR: Licht, Mitte, Schatten, Rand; Sand und Geist
STUFEN=16
def _bild(k,art,st=0):
    """st 0..STUFEN: die Bollen schrumpfen einzeln weg, wie im Zeichentrick"""
    if (k,art,st) in _S: return _S[k,art,st]
    r=np.random.RandomState(40+k); X,Y=np.meshgrid(*(2*[np.linspace(-1.12,1.12,N,dtype=np.float32)])); H=np.full((N,N),-9.,np.float32); S=np.zeros((N,N),np.float32); D=np.full((N,N),9.,np.float32)
    C=[(0,0,.30,.62)]+[(.60*math.cos(a)*q,.54*math.sin(a)*q,.06*r.rand(),r.uniform(.30,.46)) for a,q in((2*np.pi*(j+.5*r.rand())/9,r.uniform(.72,1.05)) for j in range(9))]
    e=st/STUFEN; weg=[.42]+list(r.permutation(len(C)-1)/(len(C)-1)*.55)
    for (x,y,z,R),w_ in zip(C,weg):
        R=R*(1-min(1.,max(0.,(e-w_)/.45))**1.3)
        if R<.03: continue
        d2=(X-x)**2+(Y-y)**2; h=z+np.sqrt(np.maximum(R*R-d2,0)); g=(d2<R*R)&(h>H); n=((X-x)*-.50+(Y-y)*-.62+(h-z)*.60)/R; S[g]=n[g]; H[g]=h[g]; D=np.minimum(D,np.sqrt(d2)-R)
    L,M,T,K=[np.array(c,np.float32) for c in FARB[art]]; s=lambda x,a,b: np.clip((x-a)/(b-a),0,1)[...,None]; S=cv2.GaussianBlur(S,(0,0),5)*.55+.45*(-.42*X-.52*Y+.30); c=T+(M-T)*s(S,-.02,.06); c=c+(L-c)*s(S,.34,.44); px=2.24/N; c=c+(K-c)*s(D,-3.2*px,-1.8*px)*(.75 if art==0 else .0); A=np.clip(-D/(1.5*px),0,1)
    q=cv2.resize(r.rand(9,9).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)*.7+cv2.resize(r.rand(22,22).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)*.3
    if art: A=np.clip(1-np.hypot(X,Y),0,1)**.8*np.clip(.25+q,0,1); c=cv2.GaussianBlur(c,(0,0),9)
    _S[k,art,st]=(c,A,q); return _S[k,art,st]
def malen(im,t,z,a,R,f,p):
    """im: BGR uint8, z: Tiefe entlang der Blickachse, R,f(px),p Kamera"""
    L=[]
    for t0,x,y,z0,vx,vy,vz,g,d,k,w,art in E_:
        u=(t-t0)/d
        if not 0<u<1: continue
        q=(1-math.exp(-3.4*u))/3.4*d*1.7; r=g*min(1.25,.35+1.5*u**.5); P=np.array((x+vx*q,y+vy*q,z0+vz*q*(1. if art==0 else 1.5)+r*.55)); c=(P-p)@R; T=-c[2]
        if T<.45: continue
        L.append((T,c[0]/T,c[1]/T,r,u,k,w,art))
    if not L: return im
    h,b=im.shape[:2]; o=im.astype(np.float32)/255; Z=np.where(a>.02,z,1e4).astype(np.float32); L.sort(reverse=True)
    for T,cx,cy,r,u,k,w,art in L:
        x,y=b/2+cx*f,h/2-cy*f; rp=r*f/T
        if rp<2: continue
        m=rp*1.12; x0,x1,y0,y1=int(max(0,x-m*1.3)),int(min(b,x+m*1.3)),int(max(0,y-m*1.3)),int(min(h,y+m*1.3))
        if x1-x0<2 or y1-y0<2: continue
        c,A,n=_bild(k,art,0 if art else min(STUFEN,int(max(0.,(u-.22)/.78)*STUFEN))); M=cv2.getRotationMatrix2D((N/2,N/2),w+u*12,2*m/N); M[:,2]+=(x-N/2-x0,y-N/2-y0); W=lambda q: cv2.warpAffine(q,M,(x1-x0,y1-y0),flags=cv2.INTER_AREA if m<N/2 else cv2.INTER_LINEAR); c,A_,n=W(c),W(A),W(n)
        v=np.clip((Z[y0:y1,x0:x1]-T+r*.55)/(r*.5),0,1)
        if art==0: A_=A_*(.93-.30*u)*min(1,u*14+.3)
        else: A_=A_*.50*math.sin(math.pi*u)**.8
        al=(A_*v)[...,None]; q=o[y0:y1,x0:x1]; o[y0:y1,x0:x1]=q*(1-al)+(c*al if art==0 else (q+(1-q)*c)*al)
    return (np.clip(o,0,1)*255).astype(np.uint8)
