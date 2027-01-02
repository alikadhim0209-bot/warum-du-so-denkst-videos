"""Look fuer „Er jagt den Wasserdieb“: helle Mondnacht, Wrack, Sternenhaut, Regen.  w_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import k2_himmel; MOND=np.array((0,1,.46)); MOND=MOND/np.linalg.norm(MOND)
import post, k2_post as K, w_nass as NA_
from skygen import hexv
WD=K.WD; EX=WD+'/exr_w'; FR=WD+'/fr_w'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+('/w_kamera_t.npz' if os.path.exists(WD+'/w_kamera_t.npz') else '/w_kamera.npz')
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/w_warp.json')) if os.path.exists(WD+'/w_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th,sm=K.ez,K.th,post.sm
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
#      Zeit, Blitz, Ruck, Dauer
HITS=[(2.58,.28,.0075,.38),(11.47,.30,.0100,.50),(22.45,.0,.0055,.45),(31.05,.0,.0025,.30),(42.745,.70,.0120,.55),(49.62,.18,.0030,.40),(51.22,.55,.0110,.80),(57.05,.0,.0030,.40)]
NACHT=[(0,'#070a20'),(.15,'#0d1434'),(.32,'#182450'),(.5,'#28407a'),(.68,'#4a6cae'),(.85,'#9dbbe6'),(1,'#eef4ff')]
REGEN=[(0,'#090d1e'),(.15,'#101a33'),(.32,'#1a2c4c'),(.5,'#2a4668'),(.68,'#416684'),(.85,'#6d97ac'),(1,'#b4d4dc')]
def _lut(st_): x=np.linspace(0,1,1024); return np.stack([np.interp(x,[s[0] for s in st_],[hexv(s[1])[c] for s in st_]) for c in range(3)],1).astype(np.float32)
L1,L2=_lut(NACHT),_lut(REGEN); _D=[None]; _r=np.random.RandomState(7); STERN=_r.normal(size=(2600,3)); STERN/=np.linalg.norm(STERN,axis=1)[:,None]; STERN=STERN[STERN[:,2]>-.15]; SH=_r.rand(len(STERN))**5; SP=_r.rand(len(STERN))*6.28
ME1=np.cross(MOND,(0,0,1.)); ME1/=np.linalg.norm(ME1); ME2=np.cross(ME1,MOND); MR=.175
def _krater(n=768):
    r=np.random.RandomState(12); q=(np.arange(n)+.5)/n*2-1; X,Y=np.meshgrid(q,q); g=np.zeros((n,n),np.float32)
    for o in range(5): k=4*2**o; g+=cv2.resize(r.rand(k,k).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)*.5**o
    g/=1.94; m=sm(g,.50,.62)*.16+sm(g,.60,.70)*.08
    for _ in range(46):
        x,y=r.uniform(-.9,.9,2); s=r.uniform(.02,.10)*(1+.8*(r.rand()<.15)); d=np.hypot(X-x,Y-y)/s; m+=.10*(d<1)*(1-.5*d); m-=.10*np.exp(-((d-1.03)/.10)**2)
    return np.clip(1-m,.55,1.12).astype(np.float32)
KR=_krater()
def himmel(h,w,cam,S):
    """Sternenhimmel mit riesigem Mond hinter den Laeufern; im Regen ziehen Wolken davor"""
    if _D[0] is None: _D[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    R,f=cam; T=S['t']; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@R.T.astype(np.float32)
    q=np.hypot(d[...,0],d[...,1])+1e-6; r=np.arccos(np.clip(d[...,2],-1,1))/k2_himmel.TM; N=_D[0].shape[0]; v=cv2.remap(_D[0],((d[...,0]/q*r+1)/2*N-.5).astype(np.float32),((d[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); rg=S['regen']; v0=np.clip((v-.24)*.95,0,1); w_=sm(v,.30,.52)
    im=L1[np.clip(v0*1023,0,1023).astype(int)]*(1-rg)+L2[np.clip((v*.75+.10)*1023,0,1023).astype(int)]*rg; e=np.arcsin(np.clip(d[...,2],-1,1)); im=im+(np.exp(-(np.maximum(e,0)/.16)**1.2)*(.16*(1-.5*rg)))[...,None]*np.array((.95,.72,.55),np.float32)
    # Sterne
    c=STERN@R; k=c[:,2]<-.15; x=(w/2+f*c[k,0]/-c[k,2]); y=(h/2-f*c[k,1]/-c[k,2]); g=(x>2)&(x<w-3)&(y>2)&(y<h-3); x,y,s,p=x[g],y[g],SH[k][g],SP[k][g]; L=np.zeros((h,w),np.float32); xi,yi=x.astype(int),y.astype(int); b=(.35+1.5*s)*(.8+.2*np.sin(T*2.5+p)); np.maximum.at(L,(yi,xi),b); gr=h/1920; L=cv2.GaussianBlur(L,(0,0),.9*gr+.25)*(6.*(.9*gr+.25)**2)+cv2.GaussianBlur(L*(L>1.2),(0,0),5*gr+.3)*26*gr
    im=im+(L*(1-.75*w_)*(1-rg))[...,None]*np.array((1.,.93,.85),np.float32)
    # Mond
    an=np.arccos(np.clip(d@MOND.astype(np.float32),-1,1)); mx,my=d@ME1.astype(np.float32)/MR,d@ME2.astype(np.float32)/MR; n=KR.shape[0]; kr=cv2.remap(KR,((mx+1)/2*n).astype(np.float32),((my+1)/2*n).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); di=(1-sm(an/MR,.993,1.007)); wo=sm(v,.50,.70)*.35*sm(-my,-.2,.9); far=np.array((.86,.97,1.02),np.float32)*(.93*kr)[...,None]*(1-.10*sm(mx*.5-my*.5,-.2,1.)[...,None])
    sc=(1-.92*rg); im=im+(np.exp(-np.maximum(0,an/MR-1)/.75)*.34+np.exp(-np.maximum(0,an/MR-1)/3.)*.20)[...,None]*np.array((1.,.78,.58),np.float32)*sc; a=(di*(1-wo)*sc)[...,None]; return np.clip(im*(1-a)+far*a,0,1.6).astype(np.float32)
_ld=-np.array((math.sin(math.radians(192))*math.sin(math.radians(50)),-math.cos(math.radians(192))*math.sin(math.radians(50)),math.cos(math.radians(50))))
STRAHL=[((x,y,z),tuple(np.array((x,y,z))+_ld*((z-.02)/-_ld[2])),b,b*1.25) for x,y,z,b in((-6.6,3.2,3.9,.16),(-3.2,3.9,2.6,.10),(-.5,2.25,5.05,.85),(3.3,3.4,3.7,.12),(4.4,2.2,4.9,.15),(6.3,3.2,3.2,.10),(7.6,2.3,3.9,.14))]
def strahlen(h,w,cam,p,z,a,t):
    """Mondlicht faellt in Bahnen durch die Ritzen des Wracks; was davor steht, verdeckt die Bahn"""
    fk=an_aus(t,36.6,38.5,52.,54.); k=.20*(1+.18*math.sin(t*.9))*an_aus(t,23.6,25.5,58.9,60.)*(1-.5*fk)*(1-.55*an_aus(t,51.7,52.6,57.4,59.))
    if k<.005: return None
    q=3; R,f=cam; f=f/q; hh,ww=h//q,w//q; X,Y=np.meshgrid((np.arange(ww,dtype=np.float32)-ww/2)/f,-(np.arange(hh,dtype=np.float32)-hh/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1)@np.asarray(R,np.float32).T; Z_=cv2.resize(np.where(a>.02,z,1e4),(w,h),interpolation=cv2.INTER_NEAREST); o=np.zeros((h,w),np.float32); dd=(d*d).sum(-1)
    for n,(P,Q,b0,b1) in enumerate(STRAHL):
        P,Q=np.array(P),np.array(Q); e=Q-P; r=p-P; de=d@e.astype(np.float32); ee=e@e; dr=d@r.astype(np.float32); er=e@r; D=np.maximum(dd*ee-de*de,1e-5); s=np.clip((dd*er-de*dr)/D*1.,0,1); tt=(s*de-dr)/dd; M=(p+d*tt[...,None])-(P+s[...,None]*e); l=np.linalg.norm(M,axis=-1); b=b0+(b1-b0)*s
        w_=np.clip(l/b,0,1); g=(1-w_*w_)**1.2*(1-.72*s)*np.minimum(1,s*9+.25)*(tt>.3)*np.clip((tt-.3)/.8,0,1); 
        if g.max()<.01: continue
        g=cv2.resize(g.astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR); tt=cv2.resize(tt.astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR); o=np.maximum(o,g*sm(Z_-tt,-.05,.25))
    return o*k
_rr=np.random.RandomState(5); RT=[(_rr.rand(n,3),.15+.20*_rr.rand(n),np.array(b,float),g) for n,b,g in((1300,(11.,11.,8.),1.),(3400,(44.,44.,17.),.62))]; SPR=_rr.rand(1500,4)
_hb=lambda x: 4.75*(1-.80*sm(x,6.,12.))*(1-.12*sm(-x,3,9)); _ho=lambda x: 5.7*(1-.30*sm(x,7.,12.))
def _trocken(x,y,z):
    """im Wrack regnet es nur unter den beiden Loechern"""
    q=np.abs(y)/_hb(x); drin=(np.abs(x)<9.2)&(q<1)&(z<_ho(x)*np.sqrt(np.clip(1-np.clip(q,0,1)**2.5,0,1))); return drin&~((np.abs(x+.5)<1.38)&(np.abs(y-2.25)<1.)|(np.abs(x-5.15)<1.1)&(y<-.1)&(y>-1.9))
def regen(im,z,a,cam,p,T,t):
    """Regen als feine Striche: jeder Tropfen faellt in der Welt, Figuren und Planken verdecken ihn; auf dem Boden springen kleine Kronen auf"""
    an=an_aus(t,51.75,52.3,56.6,58.2)
    if an<.01: return im
    R,f=cam; R=np.asarray(R); h,w=im.shape[:2]; zz=cv2.resize(np.where(a>.02,z,1e4).astype(np.float32),(w,h),interpolation=cv2.INTER_NEAREST); o=np.zeros((h,w),np.float32); SB=3; F_=1<<SB
    def pr(W): c=(W-p)@R; d=-c[:,2]; k=np.maximum(d,.05); return w/2+f*c[:,0]/k,h/2-f*c[:,1]/k,d
    for P0,L_,B,g in RT:
        W=P0*B; W[:,2]-=9.5*T; cen=p+R@np.array((0,0,-min(B[0]/2-1.,18.)*1.)); cen[2]=max(cen[2],B[2]/2-.5) if B[2]>10 else cen[2]; W=(W-(cen-B/2))%B+(cen-B/2); k=(W[:,2]>.02)&~_trocken(*W.T)&(np.arange(len(W))<len(W)*an)
        x0,y0,d0=pr(W); x1,y1,d1=pr(W+np.array((.02,.0,1.))*L_[:,None]); k&=(d0>.6)&(d1>.6)&(x0>-60)&(x0<w+60)&(np.minimum(y0,y1)<h+80)&(np.maximum(y0,y1)>-80); i=np.where(k)[0]; i=i[np.argsort(-d0[i])]
        for q in np.array_split(i,9):
            if not len(q): continue
            m=np.zeros((h,w),np.float32); dq=d0[q]
            for j in q: b=max(1,int(round(f*.0034/d0[j]))); cv2.line(m,(int(x0[j]*F_),int(y0[j]*F_)),(int(x1[j]*F_),int(y1[j]*F_)),float(g*min(1.,.30+1.9/d0[j])),b,cv2.LINE_AA,SB)
            o=np.maximum(o,m*(zz>dq.mean()))
    B=np.array((26.,26.)); cen=p+R@np.array((0,0,-9.)); u=(T/.22+SPR[:,2])%1.; n=np.floor(T/.22+SPR[:,2]); xy=(SPR[:,:2]*B+np.stack([n*7.31,n*4.77],1)-(cen[:2]-B/2))%B+(cen[:2]-B/2); W=np.column_stack([xy,np.full(len(xy),.03)]); x,y,d=pr(W); k=(d>.8)&(x>4)&(x<w-4)&(y>4)&(y<h-4)&~_trocken(xy[:,0],xy[:,1],.02+0*x)&(np.arange(len(x))<len(x)*an); q=np.where(k)[0]; q=q[np.abs(zz[y[q].astype(int),x[q].astype(int)]-d[q])<.35+.03*d[q]]; neig=float(np.clip(-R[2,2],-1,1)); sq=max(.22,abs(R[2,2])); m=np.zeros((h,w),np.float32)
    for j in q:
        r=f*(.012+.040*u[j])/d[j]; s=float(.75*(1-u[j])*min(1.,5./d[j]+.25)); 
        if r<1.2: continue
        cv2.ellipse(m,(int(x[j]*F_),int(y[j]*F_)),(int(r*F_),int(r*sq*F_)),0,0,360,s,max(1,int(r*.14)),cv2.LINE_AA,SB)
        hh=f*.055*4*u[j]*(1-u[j])/d[j]
        for e in(-.6,.1,.7): X,Y=x[j]+e*r,y[j]-hh*(1-.35*abs(e)); cv2.line(m,(int(X*F_),int(Y*F_)),(int(X*F_),int((Y-max(1.,hh*.3))*F_)),s,max(1,int(r*.16)),cv2.LINE_AA,SB)
    o=np.maximum(o,m)[...,None]*.80; return np.clip(im*(1-o)+np.array((255.,238.,205.),np.float32)*o,0,255).astype(np.uint8)
def look(i):
    T=i/FPS; t=st(T); fl=0; sh=[0,0,0]
    for a,f,s,du in HITS:
        n=t-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.12)); sh[0]+=s*k*k*math.sin(n*83+a); sh[1]+=s*k*k*math.sin(n*71+a*2+1); sh[2]+=s*k*k*1.9
    drin=an_aus(t,24.6,25.6,59.1,60.1)*(1-an_aus(t,51.7,52.2,55.0,55.6)); rg=an_aus(t,51.7,52.6,57.4,59.0); st_=an_aus(t,47.5,50.,57.8,59.6); fk=an_aus(t,36.8,38.5,52.5,54.); beb=an_aus(t,22.4,22.6,23.3,24.)*.0022+an_aus(t,50.7,51.2,52.,52.8)*.0024; sh[0]+=beb*math.sin(T*49); sh[1]+=beb*math.sin(T*57+1)
    m=lambda a,b,k: tuple(float(x*(1-k)+y*k) for x,y in zip(a,b))
    P=dict(sky='dom',fog=K.mixf(46,13,drin),fog0=K.mixf(7,2.5,drin),fogmax=K.mixf(.70,.34,drin),fogmul=K.mixf(.85,.6,drin),fogadd=m(m((.05,.03,.015),(.10,.055,.03),drin),(.16,.11,.03),st_*drin*.6),bloom=.95+.30*st_+.5*fl,parts=[dict(wind=(-.6,.5,.15) if drin<.5 else (.03,.02,.04),n=int(150*(1-rg)+40),col=(1.,.82,.62) if st_<.5 else (1.,.95,.55),size=.0028)],grade=dict(sh=m((.050,.016,.016),(.060,.038,.010),st_),hi=m((-.02,.0,.02),(.02,.02,-.01),st_),sat=1.13,con=1.10,br=.012),sun=dict(dir=tuple(MOND),col=(1.,.80,.60),rays=.50*(1-rg),halo=.10*(1-rg)),line=.87,flash=0,haar=True,klar=.60,haar_dunkel=.25,vig=.55+.12*drin,figz=8)
    if drin<.5: P['mist']=dict(h=1.5,amt=.42,d=24,near=8,v=-4,mul=1.1,add=(.05,.03,.02))
    if fk>.05: P['parts'].append(dict(wind=(.1,-.7,.5),n=int(60*fk),col=(.25,.55,1.),size=.0035,seed=5))
    if fl: P['bloom']+=fl
    s=max(.30*(1-th(t,.5,1.2)),.55*an_aus(t,2.40,2.50,2.62,2.80),.42*an_aus(t,10.15,10.4,11.3,11.5),.62*an_aus(t,42.2,42.5,42.78,43.),.40*an_aus(t,51.15,51.3,51.9,52.2),.24*th(t,59.9,60.5),.24*(t>60.5))
    if s>.04 and Z: x,y=K.schirm(min(i,NB-1),(Z['nio'] if t<2.3 or t>59 or 10<t<11.5 else Z['held'])[min(i,NB-1)]+np.array((0,0,1.1))); P['speed']=(min(.9,max(.1,x)),min(.9,max(.1,y)),s,int(T*15+.01),(1.,.93,.86))
    k=int(round((t-42.745)*30)); 
    if 0<=k<2: P['treffer']=1+k
    return P,(1.025+sh[2],sh[0],sh[1]),dict(T=T,t=t,fl=fl,regen=rg)
def wischen(im,i,z,a,kraft=.60):
    """Bewegungsunschaerfe der Welt aus der Kamerafahrt; beide Figuren bleiben scharf"""
    h,w=im.shape[:2]; q=2; zz=cv2.resize(np.where(a>.02,z,1e4),(w//q,h//q),interpolation=cv2.INTER_NEAREST).astype(np.float32); hh,ww=zz.shape; i0,i1=max(0,i-1),min(NB-1,i+1); f=Z['f'][i]*hh; R=Z['R'][i]; X,Y=np.meshgrid((np.arange(ww)-ww/2)/f,-(np.arange(hh)-hh/2)/f); W=np.stack([X*zz,Y*zz,-zz],-1)@R.T+Z['p'][i]
    def pr(k,W): c=(W-Z['p'][k])@Z['R'][k]; d=np.maximum(.15,-c[...,2]); fk=Z['f'][k]*hh; return ww/2+fk*c[...,0]/d,hh/2-fk*c[...,1]/d
    fig=0
    for k,r in(('held',(2.5,3.0)),('nio',(1.15,1.45))): fig=np.maximum(fig,1-post.sm(np.linalg.norm(W-(np.asarray(Z[k][i])+np.array((0,0,1.))),axis=-1),*r)*1.)
    u0,v0=pr(i0,W); u1,v1=pr(i1,W); n=max(1,i1-i0); dx=((u1-u0)/n*kraft*q).astype(np.float32); dy=((v1-v0)/n*kraft*q).astype(np.float32); l=np.hypot(dx,dy); k=np.minimum(1,150*h/1920/np.maximum(l,1e-3)); dx*=k; dy*=k
    if np.percentile(l,90)<1.2: return im
    dx,dy=[cv2.resize(cv2.GaussianBlur(cv2.medianBlur(v,5),(0,0),3),(w,h)) for v in(dx,dy)]; fig=cv2.resize(fig.astype(np.float32),(w,h)); bg=1-fig; XX,YY=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); S=np.zeros_like(im,np.float32); G=np.zeros((h,w),np.float32)+1e-3; S+=im*1e-3; g=im.astype(np.float32); N=int(np.clip(np.percentile(np.hypot(dx,dy),97)/3.5,9,43))      # so viele Zwischenbilder, dass keine Kaemme zu sehen sind
    for s in np.linspace(-.5,.5,N): mx,my=XX+dx*s,YY+dy*s; b=cv2.remap(bg,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); S+=cv2.remap(g,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*b[...,None]; G+=b
    fig=cv2.GaussianBlur(fig,(0,0),1.5)[...,None]; return np.clip(S/G[...,None]*(1-fig)+g*fig,0,255).astype(np.uint8)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; tr=P.pop('treffer',0); post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S)
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr')
    if Z and 0<i<NB-1: im=wischen(im,i,z,a)
    im=NA_.nass(im,z,a,(np.array(J['R']),J['f']*h),np.array(J['p']),J,S['T'])
    g=strahlen(h,w,(np.array(J['R']),J['f']*h),np.array(J['p']),z,a,S['t'])
    if g is not None: im=(np.clip(1-(1-im/255.)*(1-g[...,None]*np.array((1.,.80,.66),np.float32)),0,1)*255).astype(np.uint8)
    im=regen(im,z,a,(np.array(J['R']),J['f']*h),np.array(J['p']),S['T'],S['t'])
    if S['fl']: im=(np.clip(im/255.*(1+S['fl'])+np.array((.22,.17,.12))*S['fl'],0,1)*255).astype(np.uint8)
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if tr: im=K.schlagbild(im,tr)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(round(float(x)*30)) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]; q=(450,800)
        for i in g: r=do(i,None,q,EX+'/t'); [cv2.putText(r,f'{i/30:.2f}',(6,20),0,.6,c,t) for c,t in(((0,0,0),4),((255,255,255),1))]; R.append(r)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/w_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
