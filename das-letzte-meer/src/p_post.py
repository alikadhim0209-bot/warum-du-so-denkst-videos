"""Look fuer „Kein MONSTER frisst sie“: freundlicher Morgen, Riff in der Seifenblase, dann wird es ernst.  p_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,re,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post, k2_post as K, k2_himmel
from skygen import hexv
sm=post.sm; WD=K.WD; EX=WD+'/exr_p'; FR=WD+'/fr_p'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+'/p_kamera.npz'
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/p_warp.json')) if os.path.exists(WD+'/p_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th=K.ez,K.th; DAUER=66.
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
_t=open(os.path.dirname(os.path.abspath(__file__))+'/p_tanz.py').read(); TAG=eval(re.search(r'^TAG=(.*)$',_t,re.M).group(1)); WECH=eval(re.search(r'^WECH=(.*)$',_t,re.M).group(1))
def tag(t):
    i=max(j for j,(a,_) in enumerate(TAG) if a-(WECH[TAG[j][1]] if j else 0)<=t); u=th(t,TAG[i][0]-WECH[TAG[i][1]],TAG[i][0]) if i else 1.
    if TAG[i][0] in(17.45,38.2): u=1. if t>TAG[i][0]-.02 else 0.        # Blase platzt: sofort
    return [(TAG[i][1],u)]+([(TAG[i-1][1],1-u)] if u<1 else [])
#      Zeit, Blitz, Ruck, Dauer
HITS=[(3.70,.0,.0035,.35),(3.94,.0,.0035,.35),(8.02,.0,.0055,.4),(8.72,.0,.0045,.4),(17.46,.26,.0140,.6),(38.18,.16,.0100,.5),(50.94,.34,.0180,.7),(53.10,.14,.0100,.5),(54.05,.0,.0060,.4),(57.38,.20,.0200,.7),(60.05,.0,.0060,.4),(65.60,.0,.0040,.4)]
def _lut(s): x=np.linspace(0,1,1024); return np.stack([np.interp(x,[q[0] for q in s],[hexv(q[1])[c] for q in s]) for c in range(3)],1).astype(np.float32)
# je Tag: Luft unten..oben, Wolken dunkel..hell, Wolkenmenge, Nebel (Farbe dazu, Staerke), Schatten, Lichter, Saettigung, Kontrast, Helligkeit
L_=lambda *c: _lut([(0,c[0]),(.16,c[1]),(.45,c[2]),(1,c[3])]); C_=lambda *c: _lut([(0,c[0]),(.35,c[1]),(.68,c[2]),(1,c[3])])
HI=dict(morgen=(L_('#fff2cc','#cdeee0','#66c2dc','#2680b8'),C_('#e0a884','#ffd2a0','#fff0d0','#ffffff'),.925,(.08,.11,.11),.34,(.004,.006,.040),(.026,.014,-.016),1.20,1.05,.016),
 blase=(L_('#e4fbf4','#a8e6ee','#3ca8d0','#1664a0'),C_('#5aa8c8','#a0dcea','#e4fbff','#ffffff'),.80,(.03,.10,.13),.30,(-.008,.012,.050),(.006,.018,.006),1.18,1.05,.014),
 ernst=(L_('#f0b0a8','#8a6aa4','#3e3a72','#151836'),C_('#1c1c3e','#40386c','#8a76a8','#f2c0c4'),.965,(.05,.04,.11),.42,(.002,-.004,.050),(.034,-.014,.016),1.10,1.12,-.002),
 biss=(L_('#ffae66','#8a4060','#2a1e4c','#0a0a22'),C_('#120f2a','#30204c','#7a4060','#ffc080'),.965,(.05,.02,.08),.44,(.000,-.002,.050),(.034,.008,-.014),1.14,1.18,-.008))
_D=[None]
def himmel(h,w,cam,t):
    """Wolken ziehen; beim Tageswechsel bleibt es hell"""
    if _D[0] is None: _D[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    R,f=cam; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@np.asarray(R).T.astype(np.float32); w_=t*.016; c,s_=math.cos(w_),math.sin(w_); e=np.arcsin(np.clip(d[...,2],-1,1))/1.30; d=np.stack([d[...,0]*c-d[...,1]*s_,d[...,0]*s_+d[...,1]*c,np.abs(d[...,2])],-1)
    q=np.hypot(d[...,0],d[...,1])+1e-6; r=np.arccos(np.clip(d[...,2],-1,1))/k2_himmel.TM; N=_D[0].shape[0]; v=cv2.remap(_D[0],((d[...,0]/q*r+1)/2*N-.5).astype(np.float32),((d[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); im=0.; ei=np.clip(np.abs(e)*1023,0,1023).astype(int)
    for n,g in tag(t):
        L,C,m,*_=HI[n]; k=sm(v,.52-.30*(m-.88)/.1*(m>.88),.66)*m; im=im+g*(L[ei]*(1-k[...,None])+C[np.clip((v-.40)*1.75*1023,0,1023).astype(int)]*k[...,None])
    return np.clip(im,0,1.3).astype(np.float32)
def in_blase(t): return an_aus(t,11.4,11.75,17.38,17.44) if t<20 else an_aus(t,31.6,31.95,38.10,38.16)
def abendsand(im,id_,w):
    """abends wird der Sand rosa bis lila statt gruenlich (nur der Boden, Kennzahl .2)"""
    h,wi=im.shape[:2]; m=cv2.resize((np.abs(id_-.2)<.006).astype(np.float32),(wi,h),interpolation=cv2.INTER_AREA)[...,None]*w; x=im.astype(np.float32); l=(x@np.array((.114,.587,.299),np.float32))[...,None]/255; f=np.array((.62,.36,.40),np.float32)*(1-l)+np.array((.74,.70,.98),np.float32)*l; z=x*.35+.65*255*np.clip(f*(l*1.45+.02),0,1); return np.clip(x*(1-m)+z*m,0,255).astype(np.uint8)
def unterwasser(im,k,T):
    """Kamera im Glas: das Wasser biegt das Bild leicht, Licht tanzt"""
    h,w=im.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); u=X/w; v=Y/w; a=.0055*w*k; im=cv2.remap(im,X+a*np.sin(v*13+T*2.1)+a*.5*np.sin(v*29-T*3.),Y+a*.8*np.sin(u*15+T*1.7),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32)/255.
    c=np.abs(np.sin(u*17+2.2*np.sin(v*9+T*1.3)+T*.9)+np.sin(v*15+2.0*np.sin(u*11-T*1.1)-T*.7)); c=np.exp(-c*5.)*np.clip(1.15-v*.55,0,1); im=im*(np.array((1.05,1.02,.86))*k+1-k)+k*(c[...,None]*np.array((.30,.28,.18))+np.array((.060,.038,.0)))
    return (np.clip(im,0,1)*255).astype(np.uint8)
_lines=post.lines; QUALLE=[False]
def lines(z,n,idc,a,*r,**k):
    """Faeden der Qualle sind oft duenner als ein Bildpunkt: rund um ihr Leuchten keine schwarzen Striche"""
    e=_lines(z,n,idc,a,*r,**k)
    if QUALLE[0]:
        g=max(1,z.shape[0]//960); m=cv2.morphologyEx((idc>.93).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5*g,5*g),np.uint8)); r=int(np.interp(m.sum()/g/g,(1500,20000),(67,17)))*g|1; e=e*(1-.96*cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(2,(r,r))).astype(np.float32),(0,0),1.5))
    return e
post.lines=lines
def look(i):
    T=i/FPS; t=st(T); fl=0; sh=[0,0,0]
    for a,f,z,du in HITS:
        n=t-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.12)); sh[0]+=z*k*k*math.sin(n*83+a); sh[1]+=z*k*k*math.sin(n*71+a*2+1); sh[2]+=z*k*k*1.6
    G=tag(t); mi=lambda j: sum(np.array(HI[n][j])*g for n,g in G); nah=in_blase(t); zeit=an_aus(t,50.94,51.1,52.95,53.15); weich=.6*an_aus(t,59.4,60.4,70,71)+.6*(1-th(t,2,4)); d=0.; gr=mi(5); gh=mi(6)
    P=dict(sky='dom',fog=30,fog0=4.5,fogmax=float(mi(4)),fogmul=.62,fogadd=tuple(mi(3)),bloom=.66+.20*weich+.4*fl+.25*nah,parts=[dict(wind=(.10,.03,.02),n=110,col=(1.,.96,.84),size=.0018)],grade=dict(sh=tuple(gr+np.array((-.03,-.01,.03))*(.6*d+.5*zeit)),hi=tuple(gh+np.array((-.03,-.005,.02))*(.8*d+.5*zeit)),sat=float(mi(7))-.18*zeit,con=float(mi(8))+.08*zeit,br=float(mi(9))-.05*d),line=.85,flash=0,haar=True,klar=.55,haar_dunkel=0.,vig=.36+.30*zeit+.14*nah,figz=7)
    if fl: P['bloom']+=fl
    return P,(1.02+sh[2],sh[0],sh[1]),dict(T=T,t=t,fl=fl)
def do(i,out,res=(1080,1920),d=EX):
    QUALLE[0]=False
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S['t'])
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,id_=post.read_exr(b+'.exr'); k=in_blase(S['t']); ab=sum(g for n,g in tag(S['t']) if n in('ernst','biss'))*(1-float(k))
    if ab>.01: im=abendsand(im,id_,ab)
    if k>.01: im=unterwasser(im,float(k)*.45,S['T'])
    if Z and 0<i<NB-1: im=K.wischen(im,i,z,a)
    if S['fl']: im=(np.clip(im/255.*(1+S['fl'])+np.array((.20,.20,.16))*S['fl'],0,1)*255).astype(np.uint8)
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(round(float(x)*30)) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]; q=(450,800)
        for i in g: r=do(i,None,q,EX+'/t'); [cv2.putText(r,f'{i/30:.2f}',(6,20),0,.6,c,t) for c,t in(((0,0,0),4),((255,255,255),1))]; R.append(r)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/p_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
