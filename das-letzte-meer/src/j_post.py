"""Look fuer „Er toetet das MONSTER jeden Tag“: jeder Tag hat seinen eigenen Himmel.  j_post.py test ziel.jpg [T,T] | fein T,T | alle k n"""
import sys,os,json,math,re,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import post, k2_post as K, k2_himmel
from skygen import hexv
sm=post.sm; WD=K.WD; EX=WD+'/exr_j'; FR=WD+'/fr_j'; os.makedirs(FR,exist_ok=True); FPS=30; ZN=WD+'/j_kamera.npz'
Z=dict(np.load(ZN)) if os.path.exists(ZN) else None; NB=len(Z['tau']) if Z else 0
if Z: K.Z=Z; K.NB=NB
W_=json.load(open(WD+'/j_warp.json')) if os.path.exists(WD+'/j_warp.json') else None
st=lambda T: float(np.interp(T,*zip(*W_))) if W_ else T
ez,th=K.ez,K.th; DAUER=66.
def an_aus(t,a,b,c,d): return th(t,a,b)*(1-th(t,c,d))
TAG=eval(re.search(r'^TAG=(.*)$',open(os.path.dirname(os.path.abspath(__file__))+'/j_tanz.py').read(),re.M).group(1)); GLAS=np.array((-.85,-1.735,1.085))
def tag(t):
    i=max(j for j,(a,_) in enumerate(TAG) if a-.55<=t); u=th(t,TAG[i][0]-.55,TAG[i][0]) if i else 1.; return [(TAG[i][1],u)]+([(TAG[i-1][1],1-u)] if u<1 else [])
#      Zeit, Blitz, Ruck, Dauer
HITS=[(.455,.0,.0070,.45),(1.335,.20,.0130,.55),(4.33,.0,.0040,.4),(6.62,.16,.0100,.5),(8.80,.12,.0080,.45),(11.10,.10,.0060,.4),(33.0,.24,.0140,.6),(47.1,.0,.0060,.5),(50.60,.0,.0130,.6),(51.42,.26,.0150,.6),(53.9,.0,.0130,.6),(54.5,.0,.0090,.5),(61.35,.0,.0080,.5),(61.72,.10,.0140,.6),(65.05,.0,.0050,.4)]
def _lut(s): x=np.linspace(0,1,1024); return np.stack([np.interp(x,[q[0] for q in s],[hexv(q[1])[c] for q in s]) for c in range(3)],1).astype(np.float32)
# je Tag: Luft unten..oben, Wolken dunkel..hell, Wolkenmenge, Nebel (Farbe dazu, Staerke), Schatten, Lichter, Saettigung, Kontrast, Helligkeit
L_=lambda *c: _lut([(0,c[0]),(.16,c[1]),(.45,c[2]),(1,c[3])]); C_=lambda *c: _lut([(0,c[0]),(.35,c[1]),(.68,c[2]),(1,c[3])])
HI=dict(rot=(L_('#ffc27a','#ff8a5a','#b8486a','#3a1e52'),C_('#5a2346','#a83a50','#f0825a','#ffd9a0'),.94,(.16,.05,.03),.40,(.030,.000,.040),(.035,.004,-.020),1.18,1.10,.004),
 mittag=(L_('#e4f4f0','#b8e0ee','#62aede','#2468b4'),C_('#8fb0cc','#c8dcea','#f4fafc','#ffffff'),.92,(.06,.08,.09),.34,(.000,.010,.040),(.015,.012,-.010),1.16,1.06,.016),
 sturm=(L_('#c4e0b4','#7cb0a0','#3a5e68','#16242e'),C_('#14222a','#2c4850','#6a968e','#cfeed0'),.97,(.02,.07,.06),.46,(-.006,.014,.030),(.000,.020,-.006),1.06,1.14,-.004),
 rosa=(L_('#ffe0b8','#ffb8a8','#d48cc0','#7468b8'),C_('#9a5a96','#e07f9c','#ffbfae','#fff2dc'),.92,(.12,.06,.07),.38,(.020,.000,.042),(.028,.006,-.004),1.16,1.05,.012),
 glas=(L_('#d6faff','#8ae0f0','#2e9cc4','#0e4a7c'),C_('#2880a8','#5cc0d8','#b4f0f6','#ffffff'),.60,(.02,.10,.13),.50,(-.010,.014,.050),(-.010,.016,.014),1.12,1.04,.012),
 nebel=(L_('#f4ece0','#dcdce0','#b4bccc','#8690a8'),C_('#9098b0','#b8bfcc','#dcdee0','#fbf6ec'),.90,(.14,.14,.15),.56,(.010,.012,.030),(.016,.012,-.004),1.04,1.05,.014),
 hell=(L_('#fff0c0','#ffe0a4','#9cd4dc','#3a8cc4'),C_('#e0a070','#f8c88c','#ffecc4','#fffdf2'),.955,(.12,.09,.04),.34,(.014,.006,.036),(.030,.014,-.022),1.18,1.06,.018),
 regen=(L_('#a8bcc8','#7c94ac','#4c6484','#26344e'),C_('#26344c','#425872','#7c94a8','#c4d6dc'),.97,(.05,.07,.10),.52,(-.004,.008,.040),(-.004,.008,.014),1.02,1.08,-.002))
_D=[None]
def himmel(h,w,cam,t):
    """Wolken ziehen; beim Tageswechsel rasen sie und es wird kurz Nacht"""
    if _D[0] is None: _D[0]=cv2.imread(WD+'/sky/dom_wert.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
    R,f=cam; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)-w/2)/f,-(np.arange(h,dtype=np.float32)-h/2)/f); d=np.stack([X,Y,-np.ones_like(X)],-1); d/=np.linalg.norm(d,axis=-1,keepdims=True); d=d@np.asarray(R).T.astype(np.float32); w_=t*.014+sum(.55*th(t,a-.75,a+.35) for a,_ in TAG[1:]); c,s_=math.cos(w_),math.sin(w_); e=np.arcsin(np.clip(d[...,2],-1,1))/1.30; d=np.stack([d[...,0]*c-d[...,1]*s_,d[...,0]*s_+d[...,1]*c,np.abs(d[...,2])],-1)
    q=np.hypot(d[...,0],d[...,1])+1e-6; r=np.arccos(np.clip(d[...,2],-1,1))/k2_himmel.TM; N=_D[0].shape[0]; v=cv2.remap(_D[0],((d[...,0]/q*r+1)/2*N-.5).astype(np.float32),((d[...,1]/q*r+1)/2*N-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT); im=0.; ei=np.clip(np.abs(e)*1023,0,1023).astype(int)
    for n,g in tag(t):
        L,C,m,*_=HI[n]; k=sm(v,.52-.30*(m-.88)/.1*(m>.88),.66)*m; im=im+g*(L[ei]*(1-k[...,None])+C[np.clip((v-.40)*1.75*1023,0,1023).astype(int)]*k[...,None])
    u=tag(t); n_=math.sin(math.pi*u[0][1]) if len(u)>1 else 0.; n_=n_**1.3*.75; return np.clip(im*(1-n_)+hexv('#0c1434')*n_*(.6+.9*v[...,None]),0,1.3).astype(np.float32)
_rr=np.random.RandomState(5); RT=[(_rr.rand(n,3),.15+.20*_rr.rand(n),np.array(b,float),g) for n,b,g in((1300,(11.,11.,8.),1.),(3400,(44.,44.,17.),.62))]; SPR=_rr.rand(1500,4)
def _trocken(x,y,z,t): r=1.25*an_aus(t,43.75,44.2,45.75,46.1); return (((x-1.38)**2+(y-1.95)**2)<r*r)&(z<2.5)          # unter dem Faecher bleibt es trocken
def regen(im,z,a,cam,p,T,t):
    """Regen als feine Striche: jeder Tropfen faellt in der Welt, Figuren und Planken verdecken ihn; auf dem Boden springen kleine Kronen auf"""
    an=an_aus(t,42.95,43.7,45.8,46.5)
    if an<.01: return im
    R,f=cam; R=np.asarray(R); h,w=im.shape[:2]; zz=cv2.resize(np.where(a>.02,z,1e4).astype(np.float32),(w,h),interpolation=cv2.INTER_NEAREST); o=np.zeros((h,w),np.float32); SB=3; F_=1<<SB
    def pr(W): c=(W-p)@R; d=-c[:,2]; k=np.maximum(d,.05); return w/2+f*c[:,0]/k,h/2-f*c[:,1]/k,d
    for P0,L_,B,g in RT:
        W=P0*B; W[:,2]-=9.5*T; cen=p+R@np.array((0,0,-min(B[0]/2-1.,18.)*1.)); cen[2]=max(cen[2],B[2]/2-.5) if B[2]>10 else cen[2]; W=(W-(cen-B/2))%B+(cen-B/2); k=(W[:,2]>.02)&~_trocken(W[:,0],W[:,1],W[:,2],t)&(np.arange(len(W))<len(W)*an)
        x0,y0,d0=pr(W); x1,y1,d1=pr(W+np.array((.02,.0,1.))*L_[:,None]); k&=(d0>1.5)&(d1>1.5)&(x0>-60)&(x0<w+60)&(np.minimum(y0,y1)<h+80)&(np.maximum(y0,y1)>-80); i=np.where(k)[0]; i=i[np.argsort(-d0[i])]
        for q in np.array_split(i,9):
            if not len(q): continue
            m=np.zeros((h,w),np.float32); dq=d0[q]
            for j in q: b=max(1,min(max(2,int(w*.0028)),int(round(f*.0034/d0[j])))); cv2.line(m,(int(x0[j]*F_),int(y0[j]*F_)),(int(x1[j]*F_),int(y1[j]*F_)),float(g*min(1.,.30+1.9/d0[j])),b,cv2.LINE_AA,SB)
            o=np.maximum(o,m*(zz>dq.mean()))
    B=np.array((26.,26.)); cen=p+R@np.array((0,0,-9.)); u=(T/.22+SPR[:,2])%1.; n=np.floor(T/.22+SPR[:,2]); xy=(SPR[:,:2]*B+np.stack([n*7.31,n*4.77],1)-(cen[:2]-B/2))%B+(cen[:2]-B/2); W=np.column_stack([xy,np.full(len(xy),.03)]); x,y,d=pr(W); k=(d>.8)&(x>4)&(x<w-4)&(y>4)&(y<h-4)&~_trocken(xy[:,0],xy[:,1],0*x,t)&(np.arange(len(x))<len(x)*an); q=np.where(k)[0]; q=q[np.abs(zz[y[q].astype(int),x[q].astype(int)]-d[q])<.35+.03*d[q]]; neig=float(np.clip(-R[2,2],-1,1)); sq=max(.22,abs(R[2,2])); m=np.zeros((h,w),np.float32)
    for j in q:
        r=f*(.012+.040*u[j])/d[j]; s=float(.75*(1-u[j])*min(1.,5./d[j]+.25)); 
        if r<1.2: continue
        cv2.ellipse(m,(int(x[j]*F_),int(y[j]*F_)),(int(r*F_),int(r*sq*F_)),0,0,360,s,max(1,int(r*.14)),cv2.LINE_AA,SB)
        hh=f*.055*4*u[j]*(1-u[j])/d[j]
        for e in(-.6,.1,.7): X,Y=x[j]+e*r,y[j]-hh*(1-.35*abs(e)); cv2.line(m,(int(X*F_),int(Y*F_)),(int(X*F_),int((Y-max(1.,hh*.3))*F_)),s,max(1,int(r*.16)),cv2.LINE_AA,SB)
    o=np.maximum(o,m)[...,None]*.80; return np.clip(im*(1-o)+np.array((255.,238.,205.),np.float32)*o,0,255).astype(np.uint8)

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
    G=tag(t); mi=lambda j: sum(np.array(HI[n][j])*g for n,g in G); d=math.sin(math.pi*G[0][1]) if len(G)>1 else 0.; nah=an_aus(t,15.8,17.2,20.4,20.9); zeit=an_aus(t,51.40,51.46,53.2,53.5); weich=an_aus(t,24.8,26.5,28.,28.4)+an_aus(t,59.,60.,61.2,61.6); gr=mi(5); gh=mi(6)
    P=dict(sky='dom',fog=30,fog0=4.5,fogmax=float(mi(4)),fogmul=.62,fogadd=tuple(mi(3)),bloom=.66+.20*weich+.4*fl+.25*nah,parts=[dict(wind=(.10,.03,.02),n=90,col=(1.,.92,.74),size=.0018)],grade=dict(sh=tuple(gr+np.array((-.03,-.01,.03))*(.6*d+.5*zeit)),hi=tuple(gh+np.array((-.03,-.005,.02))*(.8*d+.5*zeit)),sat=float(mi(7))-.18*zeit,con=float(mi(8))+.08*zeit,br=float(mi(9))-.05*d),line=.85,flash=0,haar=True,klar=.55,haar_dunkel=0.,vig=.36+.30*zeit+.14*nah,figz=6 if t<20.9 else 7)
    if fl: P['bloom']+=fl
    return P,(1.02+sh[2],sh[0],sh[1]),dict(T=T,t=t,fl=fl)
def do(i,out,res=(1080,1920),d=EX):
    QUALLE[0]=15.8<st(i/FPS)<20.9
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S['t'])
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr'); im=regen(im,z,a,(np.array(J['R']),J['f']*h),np.array(J['p']),S['T'],S['t'])
    gl=float(np.linalg.norm(np.array(J['p'])-GLAS)); k=1-sm(np.float32(gl),.076,.10)
    if k>.01: im=unterwasser(im,float(k),S['T'])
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
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/j_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
