"""Look fuer Kampf 2: Rundum-Himmel, Finsternis, Bewegungsunschaerfe, Schlagbilder.  k2_post.py test ziel.jpg i,j,.. | alle k n | fein i,j"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post
from k2_himmel import PAL2, LICHT, TM
from skygen import hexv
from kampf_post import treffer
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EX=WD+'/exr_k2'; FR=WD+'/fr_k2'; os.makedirs(FR,exist_ok=True)
Z=np.load(WD+'/k2_kamera.npz'); NB=len(Z['tau']); TAU=Z['tau']; ft=lambda x: float(np.interp(x,Z['x'],Z['film']))
def ez(t): t=max(0.,min(1.,t)); return t*t*(3-2*t)
def th(t,a,b): return ez((t-a)/(b-a))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def misch(t,K):
    if t<=K[0][0]: return np.array(K[0][1],float)
    for a,b in zip(K,K[1:]):
        if t<b[0]: k=ez((t-a[0])/(b[0]-a[0])); return np.array(a[1],float)*(1-k)+np.array(b[1],float)*k
    return np.array(K[-1][1],float)
# ------------------------------------------------ Himmel
_W=[None]
def lut(gw):
    x=np.linspace(0,1,1024); o=np.zeros((1024,3),np.float32)
    for n,g in gw.items():
        if g>0: st=PAL2[n]; o+=g*np.stack([np.interp(x,[s[0] for s in st],[hexv(s[1])[c] for s in st]) for c in range(3)],1).astype(np.float32)
    return o
E1=np.cross(LICHT,(0,0,1.)); E1/=np.linalg.norm(E1); E2=np.cross(E1,LICHT)
def himmel(h,w,cam,t,tf,gw,fin,ueber):
    if _W[0] is None: _W[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    R,f=cam; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@R.T.astype(np.float32)
    a=.010*tf; L=LICHT; K=np.array([[0,-L[2],L[1]],[L[2],0,-L[0]],[-L[1],L[0],0]]); Q=(np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K).astype(np.float32); s=d@Q.T; q=np.hypot(s[...,0],s[...,1])+1e-6; r=np.arccos(np.clip(s[...,2],-1,1))/TM; N=_W[0].shape[0]
    v=cv2.remap(_W[0],((s[...,0]/q*r+1)/2*N-.5).astype(np.float32),((s[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); im=lut(gw)[np.clip(v*1023,0,1023).astype(int)]
    if fin>.01:   # Finsternis
        an=np.arccos(np.clip(d@L.astype(np.float32),-1,1)); w_=np.arctan2(d@E2.astype(np.float32),d@E1.astype(np.float32)); R0=.152; x=an/R0; g=lambda k,e,p: np.abs(np.sin(w_*k/2+p+.35*np.sin(w_*3+p)))**e; o=ueber
        m=.42*g(23,5,1+tf*1.1)+.34*g(41,4,2.3-tf*1.7)+.30*g(11,9,1.7+tf*.7)*(1+.6*np.sin(w_*2+1))+.10*g(67,3,1+tf*3); 
        for rr,am,c in((1.10,.50,'#d8230f'),(1.055,.26,'#ff8a2e'),(1.02,.09,'#ffd27a')): e=1-post.sm(x,(rr+am*m*(.35+.65*o)+.25*o*(rr>1.09))-.02,(rr+am*m*(.35+.65*o)+.25*o*(rr>1.09))+.02); im=im*(1-e[...,None]*fin)+hexv(c)*1.15*e[...,None]*fin
        im=im+(np.exp(-np.maximum(0,x-1)/.85)*(.22+.40*o)*fin)[...,None]*np.array((.12,.38,.95),np.float32)
        vx=(1-o)*2.05; mx=np.arccos(np.clip(d@(L*math.cos(R0*vx)+(E1*.9+E2*.43)*math.sin(R0*vx)).astype(np.float32),-1,1))/R0; di=1-post.sm(mx,.995,1.010); ra=np.exp(-((mx-.985)/.030)**2)*(1-.6*o)
        im=im*(1-di[...,None]*fin)+np.array((.075,.035,.045),np.float32)*(di*fin)[...,None]+np.array((.95,.82,.76),np.float32)*(ra*di*fin*.8)[...,None]
    return np.clip(im,0,1.6)
# ------------------------------------------------ Ablauf der Stimmung
HITS=[(4.60,.45,.0085,.55),(5.0,.35,.0040,.25),(5.30,.35,.0040,.25),(5.93,.6,.0085,.40),(6.36,.5,.0080,.40),(8.26,.5,.0060,.30),(9.05,.8,.0060,.45),(11.98,.7,.0070,.40),(14.12,.6,.0080,.40),(16.86,.7,.0050,.45),(18.40,.9,.0090,.45),(18.82,.8,.0130,.80),(20.70,1.3,.0140,1.30)]
SCHLAG=[(5.93,2),(8.36,2),(14.12,2),(18.42,3)]
def look(i):
    t=float(TAU[i]); T=float(Z['alt'][i])/30; rot=float(misch(t,[(11.4,0),(12.8,1),(18.9,1),(21.2,.30)])); fin=float(misch(t,[(15.0,0),(16.7,1),(18.6,1),(19.6,0)])); hell=float(misch(t,[(20.7,0),(22.2,.62)])); gw=dict(gold=(1-rot)*(1-fin)*(1-hell),rot=rot*(1-fin)*(1-hell),fin=fin*(1-hell),hell=hell)
    m=lambda a,b,c,d=None: tuple(float(x) for x in ((1-fin)*((1-rot)*np.array(a,float)+rot*np.array(b,float))+fin*np.array(c,float)))
    fl=0; sh=[0,0,0]; col=(.45,.62,.95) if t<8 else (.75,.72,.70) if t<9.6 else (.72,.92,.62) if t<11.9 else (.35,.68,1.)
    for a,f,s,d in HITS:
        n=T-ft(a)
        if -.001<=n<d: k=1-n/d; fl=max(fl,f*max(0,1-n/.13)); sh[0]+=s*k*k*math.sin(n*83+a); sh[1]+=s*k*k*math.sin(n*71+a*2+1); sh[2]+=s*k*k*2.2
    br=.0042*th(t,1.75,1.95)*(1-th(t,2.05,2.4))+.0045*th(t,9.15,9.25)*(1-th(t,9.45,9.7))+.0032*th(t,9.85,9.95)*(1-th(t,12.3,12.5))+.0030*th(t,12.45,12.55)*(1-th(t,13.2,13.4))+.0018*th(t,17.0,17.8)*(1-th(t,18.0,18.1))+.0010; sh[0]+=br*(math.sin(T*47)+.6*math.sin(T*89+1)); sh[1]+=br*(math.sin(T*53+2)+.6*math.sin(T*97))
    hoch=max(0.,min(1.,(float(Z['p'][i][2])-9)/10))
    P=dict(sky='dom',fog=61,fog0=8,fogmax=mixf(.82,.70,hoch),fogmul=mixf(.80,.74,rot),bloom=.85+.15*rot+.5*fl,parts=[dict(wind=(-2.0,-.8,.7),n=230,col=m((.45,.46,.56),(.12,.42,1.),(.15,.5,1.)),size=.004)],mist=dict(h=2.4,amt=.72*(1-hoch),d=22,near=7,v=-5,mul=1.15,add=m((.05,.02,.03),(.0,.02,.05),(.0,.01,.03))),grade=dict(sh=m((.045,0.,.01),(.03,0.,.015),(.02,0.,.02)),sat=1.12,con=1.09,br=-.04*fin*(1-min(1,fl))),sun=dict(dir=tuple(LICHT),col=m((.45,.72,1.),(.30,.58,1.),(.35,.65,1.)),rays=.65,halo=.16),line=.9,flash=fl,flashcol=col,haar=True,klar=.72,haar_dunkel=.5,vig=.55+.12*fin,figz=9)
    if fin>.3: P['haar_rand']=tuple(c*th(t,15.8,16.6)*(1-th(t,18.0,18.3)) for c in(.05,.24,.75))
    if t>20.8: P['parts'].append(dict(wind=(.3,-1.2,1.6),n=260,col=(.15,.5,1.),size=.005,seed=4))
    for a,b,q in((1.70,1.90,dict(x0=.30,y0=-.02,x1=.44,y1=.5,seed=3)),(3.78,3.98,dict(x0=.86,y0=-.02,x1=.70,y1=.5,seed=8)),(9.62,9.80,dict(x0=.18,y0=-.02,x1=.36,y1=.5,seed=12)),(10.7,10.88,dict(x0=.80,y0=-.02,x1=.92,y1=.52,seed=21)),(17.28,17.45,dict(x0=.10,y0=-.02,x1=.22,y1=.7,seed=5)),(17.62,17.78,dict(x0=.92,y0=-.02,x1=.80,y1=.72,seed=9))):
        if a<=t<b: P['bolt']=dict(q,amt=1-.6*(t-a)/(b-a))
    v=max(.22*(t<3.1),.8*th(t,8.23,8.27)*(1-th(t,8.44,8.56)),.45*th(t,12.0,12.2)*(1-th(t,13.3,13.45)),.85*th(t,18.06,18.16)*(1-th(t,18.70,18.80)),.55*th(t,14.62,14.7)*(1-th(t,15.0,15.3)),.7*nach(T,ft(20.70),.5),.5*nach(T,ft(18.82),.3),.45*nach(T,ft(6.36),.3))
    if v>.04: x,y=schirm(i,Z['held'][i]+np.array((0,0,1.))); P['speed']=(min(.9,max(.1,x)),min(.9,max(.1,y)),v,int(T*15+.01),(.80,.90,1.) if t>11 else (.95,.90,.86))
    for a,n in SCHLAG:
        k=int(round((T-ft(a))*30))
        if 0<=k<n: P['treffer']=1+k
    return P,(1.03+sh[2],sh[0],sh[1]),dict(t=t,T=T,gw=gw,fin=fin*(1-hell),ueber=th(t,15.35,16.80))
def mixf(a,b,k): return a+(b-a)*k
def schirm(i,p,asp=9/16): c=(np.asarray(p,float)-Z['p'][i])@Z['R'][i]; d=max(.1,-c[2]); return .5+Z['f'][i]*c[0]/d/asp,.5-Z['f'][i]*c[1]/d
def wischen(im,i,z,a,kraft=.62):
    """Bewegungsunschaerfe der Welt aus der echten Kamerafahrt; der Held bleibt scharf"""
    h,w=im.shape[:2]; q=2; zz=cv2.resize(np.where(a>.02,z,1e4),(w//q,h//q),interpolation=cv2.INTER_NEAREST).astype(np.float32); hh,ww=zz.shape; i0,i1=max(0,i-1),min(NB-1,i+1); f=Z['f'][i]*hh; R=Z['R'][i]; X,Y=np.meshgrid((np.arange(ww)-ww/2)/f,-(np.arange(hh)-hh/2)/f); W=np.stack([X*zz,Y*zz,-zz],-1)@R.T+Z['p'][i]
    def pr(k,W): c=(W-Z['p'][k])@Z['R'][k]; d=np.maximum(.15,-c[...,2]); fk=Z['f'][k]*hh; return ww/2+fk*c[...,0]/d,hh/2-fk*c[...,1]/d
    he=np.asarray(Z['held'][i])+np.array((0,0,1.)); nah=np.linalg.norm(W-he,axis=-1); fig=1-post.sm(nah,2.5,3.0); u0,v0=pr(i0,W); u1,v1=pr(i1,W); n=max(1,i1-i0); dx=((u1-u0)/n*kraft*q).astype(np.float32); dy=((v1-v0)/n*kraft*q).astype(np.float32); l=np.hypot(dx,dy); k=np.minimum(1,150*h/1920/np.maximum(l,1e-3)); dx*=k; dy*=k
    if np.percentile(l,90)<1.2: return im
    dx,dy=[cv2.resize(cv2.GaussianBlur(cv2.medianBlur(v,5),(0,0),3),(w,h)) for v in(dx,dy)]; fig=cv2.resize(fig.astype(np.float32),(w,h)); bg=1-fig; XX,YY=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); S=np.zeros_like(im,np.float32); G=np.zeros((h,w),np.float32)+1e-3; S+=im*1e-3; g=im.astype(np.float32); N=int(np.clip(np.percentile(np.hypot(dx,dy),97)/3.5,9,43))      # so viele Zwischenbilder, dass keine Kaemme zu sehen sind
    for s in np.linspace(-.5,.5,N): mx,my=XX+dx*s,YY+dy*s; b=cv2.remap(bg,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); S+=cv2.remap(g,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)*b[...,None]; G+=b
    fig=cv2.GaussianBlur(fig,(0,0),1.5)[...,None]; return np.clip(S/G[...,None]*(1-fig)+g*fig,0,255).astype(np.uint8)
def schlagbild(im,n):
    """wie treffer(), aber doppelt gross gerechnet und dann verkleinert: glatte Kanten statt Pixelstufen"""
    h,w=im.shape[:2]; q=cv2.resize(im,(w*2,h*2),interpolation=cv2.INTER_CUBIC); g=cv2.GaussianBlur(q,(0,0),3.4).astype(np.float32)@np.array([.14,.56,.30],np.float32); a,b=np.percentile(g[::4,::4],(52,86)); hell=n%2==1; C=((14,8,10),(20,122,255),(235,250,255)) if hell else ((235,250,255),(20,40,216),(14,8,10)); o=np.zeros_like(q); o[:]=C[0]; o[g>a]=C[1]; o[g>b]=C[2]
    k=cv2.Canny(cv2.GaussianBlur(q,(0,0),2.6),28,70); k=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(6,6))); o[k>0]=C[0] if hell else C[2]; return cv2.resize(cv2.GaussianBlur(o,(0,0),1.3),(w,h),interpolation=cv2.INTER_AREA)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; tr=P.pop('treffer',0); post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S['t'],S['T'],S['gw'],S['fin'],S['ueber'])
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr'); im=wischen(im,i,z,a)
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if tr: im=schlagbild(im,tr)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]
        for i in g: q=do(i,None,(360,640),EX+'/t'); cv2.putText(q,f'{i} {TAU[i]:.2f}',(6,20),0,.6,(0,0,0),4); cv2.putText(q,f'{i} {TAU[i]:.2f}',(6,20),0,.6,(255,255,255),1); R.append(q)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(i),f'{WD}/out/k2_fein_{i}.jpg',(1080,1920),EX+'/g') for i in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
