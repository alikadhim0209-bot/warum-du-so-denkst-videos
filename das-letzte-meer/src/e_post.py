"""Look fuer „Papa hat sie VERGESSEN“: warmer Leuchtturm voller Glaeser, draussen klare Nacht ueber dem trockenen Meer.  e_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post, k2_post as K
from skygen import hexv
WD=K.WD; EX=WD+'/exr_e'; FR=WD+'/fr_e'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+'/e_kamera.npz'
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/e_warp.json')) if os.path.exists(WD+'/e_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th=K.ez,K.th; DAUER=67.; SPRUNG=66.62
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
#      Zeit, Blitz, Ruck, Dauer   (Blitz selten und kurz)
HITS=[(-.30,.0,.0035,.4),(23.42,.14,.0035,.30),(47.34,.10,.0070,.45),(48.35,.0,.0120,.6),(53.10,.24,.0130,.55),(54.05,.0,.0080,.45),(54.5,.0,.0080,.45),(55.0,.0,.0080,.45),(55.55,.0,.0070,.5),(57.78,.12,.0040,.35)]
def gold_(t):
    """das Bild laeuft golden voll und gibt am Anfang wieder frei"""
    if t>=SPRUNG: return max(0.,1-(t-SPRUNG)/.36)**1.2
    return th(t,66.05,SPRUNG)**2.2
_D=[None]
def himmel(h,w,cam,t):
    """klare Nacht: tiefes Blau, ziehende Wolken, Sterne; wenn die Linse angeht, warmer Schein"""
    if _D[0] is None: _D[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    import k2_himmel; R,f=cam; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@np.asarray(R).T.astype(np.float32); c,s_=math.cos(t*.010),math.sin(t*.010); d=np.stack([d[...,0]*c-d[...,1]*s_,d[...,0]*s_+d[...,1]*c,np.abs(d[...,2])],-1)
    q=np.hypot(d[...,0],d[...,1])+1e-6; r=np.arccos(np.clip(d[...,2],-1,1))/k2_himmel.TM; N=_D[0].shape[0]; v=cv2.remap(_D[0],((d[...,0]/q*r+1)/2*N-.5).astype(np.float32),((d[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    u=np.clip((v-.42)/.40,0,1)[...,None]; im=hexv('#10204e')*(1-u)+hexv('#4a64a8')*u; g=th(t,55.3,56.4)*(1-th(t,64.5,66)*.3); im=im+g*(hexv('#ffb860')*(.16+.30*u)); return np.clip(im,0,1.3).astype(np.float32)
def look(i):
    T=i/FPS; t=st(T); fl=0; sh=[0,0,0]; s=t-DAUER if t>=SPRUNG else t
    for a,f,z,du in HITS:
        n=s-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.12)); sh[0]+=z*k*k*math.sin(n*83+a); sh[1]+=z*k*k*math.sin(n*71+a*2+1); sh[2]+=z*k*k*1.6
    dunkel=an_aus(s,47.35,47.8,55.6,56.8); frei=an_aus(s,53.9,54.8,56.0,57.2); gold=an_aus(s,23.6,24.,25.5,27)+.7*an_aus(s,57.2,57.8,60,61)+frei; kalt=an_aus(s,43.9,44.6,47.3,47.8)*.6+.5*an_aus(s,27.0,27.8,29.4,30.4); w=gold_(t)
    P=dict(sky='dom',fog=24,fog0=3.2,fogmax=.24,fogmul=.55,fogadd=(.10-.05*dunkel,.065-.02*dunkel,.050+.06*dunkel),bloom=.90+.40*min(1,gold)+.4*fl+.5*w,parts=[dict(wind=(.03,.02,.02+.25*frei),n=150,col=(1.,.82,.50),size=.0019)],grade=dict(sh=(.026-.020*dunkel-.02*kalt,.012,.044+.035*dunkel+.02*kalt),hi=(.022+.03*min(1,gold)-.03*dunkel-.02*kalt,.008+.014*min(1,gold),-.022-.02*min(1,gold)+.05*dunkel+.03*kalt),sat=1.14-.16*kalt,con=1.07+.05*dunkel,br=.022-.010*dunkel),line=.85,flash=0,haar=True,klar=.55,haar_dunkel=0.,vig=.46+.16*dunkel,figz=5)
    if fl: P['bloom']+=fl
    return P,(1.02+sh[2],sh[0],sh[1]),dict(T=T,t=s,fl=fl,w=w)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S['t'])
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr')
    if Z and 0<i<NB-1: im=K.wischen(im,i,z,a)
    if S['fl']: im=(np.clip(im/255.*(1+S['fl'])+np.array((.10,.17,.24))*S['fl'],0,1)*255).astype(np.uint8)
    if S['w']>.002: q=S['w']; im=(np.clip(im/255.*(1+.6*q)*(1-q)+np.array((.62,.90,1.))*q,0,1)*255).astype(np.uint8)
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(round(float(x)*30)) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]; q=(450,800)
        for i in g: r=do(i,None,q,EX+'/t'); [cv2.putText(r,f'{i/30:.2f}',(6,20),0,.6,c,t) for c,t in(((0,0,0),4),((255,255,255),1))]; R.append(r)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/e_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
