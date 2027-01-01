"""Look fuer „Mach die Tuer nicht auf“: Nacht in der Kajuete.  d_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post, k2_post as K
from skygen import hexv
WD=K.WD; EX=WD+'/exr_d'; FR=WD+'/fr_d'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+'/d_kamera.npz'
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/d_warp.json')) if os.path.exists(WD+'/d_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th=K.ez,K.th
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
#      Zeit, Blitz, Ruck, Dauer
HITS=[(10.33,.0,.0030,.30),(12.0,.03,.0040,.28),(12.45,.03,.0042,.28),(12.9,.04,.0055,.34),(43.1,.10,.0030,.25),(48.05,.22,.0040,.35),(54.3,.05,.0060,.35),(55.3,.06,.0075,.38),(56.35,.20,.0130,.55),(63.72,.10,.0045,.25),(63.95,.0,.0060,.3)]
def himmel(h,w,cam):
    """Nacht draussen: tiefes Blau, unten Fackelschein"""
    R,f=cam; Y=-(np.arange(h,dtype=np.float32)-h/2)/f; X=(np.arange(w,dtype=np.float32)-w/2)/f; X,Y=np.meshgrid(X,Y); d=np.stack([R[i,0]*X+R[i,1]*Y-R[i,2] for i in range(3)],-1); e=d[...,2]/np.linalg.norm(d,axis=-1); t=np.clip((e+.12)/.55,0,1)[...,None]; im=hexv('#3a3358')*(1-t)+hexv('#101a3c')*t; g=np.exp(-((e+.10)/.16)**2)[...,None]; return (im+g*hexv('#a8582c')*.55).astype(np.float32)
def look(i):
    T=i/FPS; t=st(T); fl=0; sh=[0,0,0]
    for a,f,s,du in HITS:
        n=t-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.12)); sh[0]+=s*k*k*math.sin(n*83+a); sh[1]+=s*k*k*math.sin(n*71+a*2+1); sh[2]+=s*k*k*1.6
    sp=th(t,42,47)*(1-th(t,50,51.5))+.7*th(t,54,56)*(1-th(t,58.5,60)); still=th(t,58.9,59.6)*(1-th(t,63.4,63.7)); br=th(t,48.1,48.5)*(1-th(t,49.8,50.6))
    P=dict(sky='dom',fog=15,fog0=1.2,fogmax=.30,fogmul=.55,fogadd=(.10,.055,.06),bloom=1.0+.4*br+.5*fl,parts=[dict(wind=(.05,.03,-.02),n=90,col=(.55,.72,.95),size=.0022)],grade=dict(sh=(.055,.018,.030),hi=(-.02,.0,.02),sat=1.12-.18*still,con=1.10,br=.012),line=.85,flash=0,haar=True,klar=.55,haar_dunkel=.15,vig=.62+.25*sp+.15*still,figz=6)
    if fl: P['bloom']+=fl
    return P,(1.02+sh[2],sh[0],sh[1]),dict(T=T,t=t,fl=fl)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam)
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
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/d_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
