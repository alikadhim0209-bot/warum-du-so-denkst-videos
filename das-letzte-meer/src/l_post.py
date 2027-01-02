"""Look fuer „Bei jeder Luege wird es groesser“: warme Kneipe im Schiffsbauch, draussen Sturm.  l_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post, k2_post as K
from skygen import hexv
WD=K.WD; EX=WD+'/exr_l'; FR=WD+'/fr_l'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+'/l_kamera.npz'
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/l_warp.json')) if os.path.exists(WD+'/l_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th=K.ez,K.th
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
#      Zeit, Blitz, Ruck, Dauer
HITS=[(-.33,.0,.0040,.4),(7.35,.10,.0045,.30),(11.52,.10,.0040,.30),(11.80,.0,.0100,.45),(16.25,.12,.0085,.45),(25.80,.12,.0050,.35),(27.72,.0,.0095,.5),(31.47,.16,.0060,.28),(32.14,.20,.0070,.28),(33.10,.22,.0085,.35),(35.02,.10,.0100,.35),(35.74,.0,.0090,.4),(41.27,.14,.0040,.3),(41.81,.0,.0150,.55),(44.12,.12,.0035,.3),(46.62,.12,.0035,.3),(47.38,.0,.0100,.42),(54.47,.12,.0030,.3),(61.05,.10,.0045,.35)]
BLITZ=(27.62,30.02,33.72,36.18,38.55)
def blitz(t): return max([0.]+[math.exp(-(t-b)*9)*(1 if (t-b)<.05 or (t-b)>.09 else .35) for b in BLITZ if 0<=t-b<.6])
_D=[None]
def himmel(h,w,cam,t):
    """Sturmnacht: dunkelblaue Wolken jagen vorbei, Blitze erhellen sie"""
    if _D[0] is None: _D[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    import k2_himmel; R,f=cam; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@np.asarray(R).T.astype(np.float32); c,s_=math.cos(t*.020),math.sin(t*.020); d=np.stack([d[...,0]*c-d[...,1]*s_,d[...,0]*s_+d[...,1]*c,np.abs(d[...,2])],-1)
    q=np.hypot(d[...,0],d[...,1])+1e-6; r=np.arccos(np.clip(d[...,2],-1,1))/k2_himmel.TM; N=_D[0].shape[0]; v=cv2.remap(_D[0],((d[...,0]/q*r+1)/2*N-.5).astype(np.float32),((d[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    b=blitz(t); u=np.clip((v-.34)/.42,0,1)[...,None]; im=hexv('#16204a')*(1-u)+hexv('#5b6ea8')*u; im=im*(1+.0*b)+b*(hexv('#8fa4e0')*.5+hexv('#e8eeff')*u*.9); return np.clip(im,0,1.3).astype(np.float32)
def look(i):
    T=i/FPS; t=st(T); fl=0; sh=[0,0,0]; t_=t if t<61.05 else t
    for a,f,s,du in HITS:
        n=t-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.12)); sh[0]+=s*k*k*math.sin(n*83+a); sh[1]+=s*k*k*math.sin(n*71+a*2+1); sh[2]+=s*k*k*1.6
    b=blitz(t); fl=max(fl,.20*b); st_=an_aus(t,26.,27.4,41.4,42.); gold=an_aus(t,40.3,40.9,41.9,42.5)+an_aus(t,43.3,43.8,44.7,45.2)+an_aus(t,45.9,46.3,47.2,47.7)+an_aus(t,53.5,54.2,55.9,56.6); weich=an_aus(t,50.2,51.4,54.6,55.4)
    P=dict(sky='dom',fog=26,fog0=3.0,fogmax=.26,fogmul=.55,fogadd=(.10-.05*st_,.06,.055+.06*st_),bloom=.85+.35*gold+.4*fl,parts=[dict(wind=(.05+.5*st_,.03-.6*st_,-.02),n=90,col=(1.,.80,.52),size=.0018)],grade=dict(sh=(.030-.03*st_,.010,.040+.02*st_),hi=(.02+.03*gold-.03*st_,.006+.012*gold,-.02-.02*gold+.03*st_),sat=1.14-.10*weich,con=1.07,br=.020),line=.85,flash=0,haar=True,klar=.55,haar_dunkel=0.,vig=.48+.22*weich+.10*st_,figz=6)
    if fl: P['bloom']+=fl
    return P,(1.02+sh[2],sh[0],sh[1]),dict(T=T,t=t,fl=fl)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S['t'])
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr')
    if Z and 0<i<NB-1: im=K.wischen(im,i,z,a)
    if S['fl']: im=(np.clip(im/255.*(1+S['fl'])+np.array((.10,.16,.24))*S['fl'],0,1)*255).astype(np.uint8)
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(round(float(x)*30)) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]; q=(450,800)
        for i in g: r=do(i,None,q,EX+'/t'); [cv2.putText(r,f'{i/30:.2f}',(6,20),0,.6,c,t) for c,t in(((0,0,0),4),((255,255,255),1))]; R.append(r)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/l_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
