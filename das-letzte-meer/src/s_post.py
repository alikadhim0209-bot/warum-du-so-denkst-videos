"""Look fuer „Dieses Schwert findet jeden Moerder“: goldener Nachmittag im Riesen-Gerippe.  s_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post, k2_post as K
from skygen import hexv
WD=K.WD; EX=WD+'/exr_s'; FR=WD+'/fr_s'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+'/s_kamera.npz'
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/s_warp.json')) if os.path.exists(WD+'/s_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th=K.ez,K.th
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
def nach(t,m,d): return 0. if t<m else max(0.,1-(t-m)/d)
#      Zeit, Blitz, Ruck, Dauer
HITS=[(.045,.24,.0110,.50),(6.86,.0,.0050,.35),(15.44,.0,.0050,.30),(16.64,.22,.0100,.45),(26.42,.0,.0040,.30),(39.02,.0,.0025,.5),(49.45,.0,.0040,.3),(52.62,.20,.0090,.42),(56.55,.30,.0100,.45),(57.38,.25,.0090,.42),(58.25,.40,.0125,.60)]
def _lut(st_): x=np.linspace(0,1,1024); return np.stack([np.interp(x,[q[0] for q in st_],[hexv(q[1])[c] for q in st_]) for c in range(3)],1).astype(np.float32)
import k2_himmel,s_staub; sm=post.sm; _D=[None]; WOLKE=_lut([(0,'#c8745e'),(.3,'#e79a72'),(.55,'#f7c493'),(.8,'#ffe6bd'),(1,'#fffaea')]); LUFT=_lut([(0,'#ffe0a6'),(.10,'#ffd9a0'),(.24,'#f3d5ac'),(.42,'#a9cfd0'),(.68,'#5aa2c6'),(1,'#2f6fa8')])
_sr,_sz=math.radians(56),math.radians(36); SONNE=np.array((math.sin(_sz)*math.sin(_sr),-math.cos(_sz)*math.sin(_sr),math.cos(_sr)),np.float32)
def himmel(h,w,cam):
    """Spaeter Nachmittag: oben blau, unten Gold, grosse warme Wolken"""
    if _D[0] is None: _D[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    R,f=cam; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@np.asarray(R).T.astype(np.float32)
    q=np.hypot(d[...,0],d[...,1])+1e-6; r=np.arccos(np.clip(d[...,2],-1,1))/k2_himmel.TM; N=_D[0].shape[0]; v=cv2.remap(_D[0],((d[...,0]/q*r+1)/2*N-.5).astype(np.float32),((d[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    e=np.arcsin(np.clip(d[...,2],-1,1))/1.35; im=LUFT[np.clip(e*1023,0,1023).astype(int)]; w_=sm(v,.52,.66)*.90; c=WOLKE[np.clip(((v-.48)*1.9)*1023,0,1023).astype(int)]; im=im*(1-w_[...,None])+c*w_[...,None]; return (im*1.03).astype(np.float32)
STRAHL=[((x,y,z),tuple(np.array((x,y,z))-SONNE*((z-.02)/SONNE[2])),b,b*1.3) for x,y,z,b in((2.6,-2.2,4.4,.34),(1.1,-1.3,4.9,.26),(3.6,-.6,4.0,.30),(.2,.9,4.9,.30),(2.4,1.5,4.6,.36),(3.9,3.0,4.0,.40),(1.4,4.2,4.8,.44),(-.8,3.4,4.8,.34))]
def strahlen(h,w,cam,p,z,a,t):
    """Sonne faellt in Bahnen zwischen den Rippen durch"""
    q=3; R,f=cam; f=f/q; hh,ww=h//q,w//q; X,Y=np.meshgrid((np.arange(ww,dtype=np.float32)-ww/2)/f,-(np.arange(hh,dtype=np.float32)-hh/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1)@np.asarray(R,np.float32).T; Z_=cv2.resize(np.where(a>.02,z,1e4),(w,h),interpolation=cv2.INTER_NEAREST); o=np.zeros((h,w),np.float32); dd=(d*d).sum(-1)
    for n,(P,Q,b0,b1) in enumerate(STRAHL):
        P,Q=np.array(P),np.array(Q); e=Q-P; r=p-P; de=d@e.astype(np.float32); ee=e@e; dr=d@r.astype(np.float32); er=e@r; D=np.maximum(dd*ee-de*de,1e-5); s=np.clip((dd*er-de*dr)/D,0,1); tt=(s*de-dr)/dd; M=(p+d*tt[...,None])-(P+s[...,None]*e); l=np.linalg.norm(M,axis=-1); b=b0+(b1-b0)*s; w_=np.clip(l/b,0,1); g=(1-w_*w_)**1.2*(1-.6*s)*np.minimum(1,s*6+.1)*(tt>.3)*np.clip((tt-.5)/1.2,0,1)*(.85+.15*math.sin(t*.7+n*1.9))
        if g.max()<.01: continue
        g=cv2.resize(g.astype(np.float32),(w,h)); tt=cv2.resize(tt.astype(np.float32),(w,h)); o=np.maximum(o,g*sm(Z_-tt,-.05,.35))
    return o*.19
def look(i):
    T=i/FPS; t=st(T); fl=0; sh=[0,0,0]
    for a,f,s,du in HITS:
        n=t-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.12)); sh[0]+=s*k*k*math.sin(n*83+a); sh[1]+=s*k*k*math.sin(n*71+a*2+1); sh[2]+=s*k*k*1.6
    sp=an_aus(t,56.3,56.8,60.2,61.5)+.7*an_aus(t,64.4,65.,66.8,67.4); klemm=an_aus(t,26.2,27.,29,29.6)+an_aus(t,40.5,42.,44.5,46.); weich=an_aus(t,35.0,36.,39.5,40.5)+an_aus(t,60.8,61.6,63.4,64.2)
    P=dict(sky='dom',fog=34,fog0=5.5,fogmax=.42,fogmul=.62,fogadd=(.42,.33,.20),bloom=.62+.22*weich+.22*sp+.5*fl,parts=[dict(wind=(.10,.02,.02),n=90,col=(1.,.86,.55),size=.0018)],grade=dict(sh=(.010-.03*sp,.002+.012*sp,.045+.02*sp),hi=(.03-.02*sp,.012,-.030+.02*sp),sat=1.16-.12*sp,con=1.10+.07*sp,br=.008-.035*sp),line=.85,flash=0,haar=True,klar=.55,haar_dunkel=0.,vig=.38+.50*sp+.15*klemm,figz=6)
    if fl: P['bloom']+=fl
    return P,(1.02+sh[2],sh[0],sh[1]),dict(T=T,t=t,fl=fl)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam)
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr')
    if Z and 0<i<NB-1: im=K.wischen(im,i,z,a)
    im=s_staub.malen(im,S['t'],z,a,np.array(J['R']),J['f']*h,np.array(J['p']))
    L=strahlen(h,w,(np.array(J['R']),J['f']*h),np.array(J['p']),z,a,S['t'])[...,None]; x=im/255.; c=np.array((.62,.86,1.),np.float32); im=(np.clip(x+(1-x)*L*c,0,1)*255).astype(np.uint8)
    if S['fl']: im=(np.clip(im/255.*(1+S['fl'])+np.array((.14,.20,.24))*S['fl'],0,1)*255).astype(np.uint8)
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(round(float(x)*30)) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]; q=(450,800)
        for i in g: r=do(i,None,q,EX+'/t'); [cv2.putText(r,f'{i/30:.2f}',(6,20),0,.6,c,t) for c,t in(((0,0,0),4),((255,255,255),1))]; R.append(r)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/s_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
