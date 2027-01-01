"""Look fuer „Im Maul“: Himmel mit wachsender Finsternis, Maul, Meer im Ungeheuer, Vision, Wasserblenden.  m_post.py test ziel.jpg [i,j] | alle k n | fein i,j | klein k n"""
import sys,os,json,math,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import k2_himmel; S_=np.array((.10,-1,.25)); S_=S_/np.linalg.norm(S_); k2_himmel.LICHT=S_
import post, k2_post as K
from skygen import hexv
WD=K.WD; EX=WD+'/exr_m'; FR=WD+'/fr_m'; os.makedirs(FR,exist_ok=True); Z=dict(np.load(WD+'/m_kamera.npz')); NB=len(Z['tau']); K.Z=Z; K.NB=NB; K.LICHT=S_; K.E1=np.cross(S_,(0,0,1.)); K.E1/=np.linalg.norm(K.E1); K.E2=np.cross(K.E1,S_); FPS=30
ez,th,nach,misch,schirm=K.ez,K.th,K.nach,K.misch,K.schirm
K._W[0]=cv2.imread(WD+'/sky/dom_wert_m.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/65535
def see(T): return 32.22<=T<34.92
def drin(T): return (1-th(T,20.5,21.05)) if T<21.2 else th(T,60.8,61.5)*(T<67.33)
#      Zeit, Blitz, Ruck, Dauer
HITS=[(1.50,.28,.0060,.45),(20.98,.40,.0100,.60),(22.92,.45,.0130,.80),(24.90,.60,.0110,.60),(27.92,.35,.0080,.70),(40.96,.10,.0030,.30),(42.05,.60,.0130,.70),(43.18,.20,.0070,.45),(53.52,.25,.0040,.30),(56.27,.25,.0050,.35),(61.44,.15,.0060,.40),(67.27,.95,.0120,.50),(67.55,.60,.0160,1.40),(71.56,.30,.0080,.50),(73.45,.15,.0070,.60)]
SCHLAG=[(24.90,2),(42.033,2),(67.266,3)]
def look(i):
    T=i/FPS; rot=float(misch(T,[(0,0.),(20,.25),(45,.8),(58,1.)])); fin=float(misch(T,[(56,0.),(67.4,1.),(74.4,1.)])); ue=float(np.interp(T,(0,20,45,58,67.3,67.5,75),(.30,.52,.80,.90,.985,1.,1.))); d=drin(T); z=see(T); v=th(T,38.45,38.8)*(1-th(T,40.05,40.32))*(T<41); w=th(T,67.5,69.5)
    gw=dict(gold=(1-rot)*(1-fin),rot=rot*(1-fin),fin=fin,hell=0.); m=lambda a,b,c: tuple(float(x) for x in ((1-fin)*((1-rot)*np.array(a,float)+rot*np.array(b,float))+fin*np.array(c,float)))
    fl=0; sh=[0,0,0]; col=(.45,.62,.95)
    if 27.8<T<29 or 67.5<T<69.5 or T>71.4: col=(.86,.95,.70)
    if 1.4<T<2 or 20.9<T<23: col=(.75,.72,.70)
    for a,f,s,du in HITS:
        n=T-a
        if -.001<=n<du: k=1-n/du; fl=max(fl,f*max(0,1-n/.13)); sh[0]+=s*k*k*math.sin(n*83+a); sh[1]+=s*k*k*math.sin(n*71+a*2+1); sh[2]+=s*k*k*2.2
    br=.0038*th(T,58.7,58.95)*(1-th(T,60.0,60.5))+.0016*d+.0028*th(T,67.5,67.8)*(1-th(T,69.3,70.))+.0022*th(T,70.8,71.4)*(1-th(T,74.0,74.4))+.0030*th(T,23.0,23.1)*(1-th(T,23.4,23.6))*0+.0016*v+.0008; br*=1 if T<74. else max(.2,(74.4-T)/.4); sh[0]+=br*(math.sin(T*47)+.6*math.sin(T*89+1)); sh[1]+=br*(math.sin(T*53+2)+.6*math.sin(T*97))
    hoch=max(0.,min(1.,(float(Z['p'][i][2])-9)/10)); te=np.array((.46,.44,.10))
    P=dict(sky='dom',fog=61,fog0=8,fogmax=K.mixf(.80,.66,hoch)*(1-.25*d),fogmul=K.mixf(.80,.74,rot),bloom=.85+.15*rot+.5*fl,parts=[dict(wind=(-2.0,-.8,.7),n=int(230*(1-.6*w)),col=m((.45,.46,.56),(.12,.42,1.),(.15,.5,1.)),size=.004)],mist=dict(h=2.4,amt=.66*(1-hoch)*(1-.8*d),d=22,near=7,v=-5,mul=1.15,add=m((.05,.02,.03),(.0,.02,.05),(.0,.01,.03))),grade=dict(sh=m((.045,0.,.01),(.03,0.,.015),(.03,.005,.02)),sat=1.12,con=1.09,br=-.03*fin*(1-min(1,fl))),sun=dict(dir=tuple(S_),col=m((.45,.72,1.),(.30,.58,1.),(.35,.65,1.)),rays=.62,halo=.15),line=.9,flash=fl,flashcol=col,haar=True,klar=.72,haar_dunkel=.5,vig=.55+.10*fin+.12*d,figz=9)
    if fin>.3: P['haar_rand']=tuple(c*th(T,62.,66.) for c in(.05,.24,.75))
    if w>0: P['haar_rand']=tuple((1-w)*a+w*b for a,b in zip((.05,.24,.75),(.55,.62,.30))); P['parts'].append(dict(wind=(.6,2.4,-1.0),n=int(420*w),col=(.85,.90,.62),size=.0055,seed=4)); P['grade']['sh']=(.045,.028,.0); P['fogadd']=(.06*w,.05*w,.0)
    if 27.9<T<31.5: P['parts'].append(dict(wind=(1.2,-.4,-1.6),n=int(160*(1-th(T,29.5,31.5))),col=(.85,.90,.62),size=.005,seed=6))
    if v>0: P['fogmul']=K.mixf(P['fogmul'],.55,v); P['fogadd']=tuple(v*x for x in(.17,.13,.02)); P['grade'].update(sat=1.12-.40*v,sh=tuple(a*(1-v)+b*v for a,b in zip(P['grade']['sh'],(.11,.055,0.))),br=-.04*v); P['vig']=.55+.5*v
    if z: P.update(fog=46,fog0=6,fogmax=.72,fogmul=1.,sun=None,parts=[dict(wind=(.2,-.5,.35),n=170,col=(.70,.75,.45),size=.006,seed=9)],mist=dict(h=3.2,z0=400,amt=.55,d=16,near=4,v=-3,mul=1.5,add=(.06,.05,.0)),grade=dict(sh=(.055,.03,0.),sat=1.10,con=1.10),vig=.75,bloom=1.05); del P['sun']
    for a,b,q in((5.9,6.1,dict(x0=.86,y0=-.02,x1=.74,y1=.46,seed=8)),(22.3,22.48,dict(x0=.18,y0=-.02,x1=.30,y1=.5,seed=12)),(37.5,37.68,dict(x0=.10,y0=-.02,x1=.22,y1=.55,seed=5)),(44.9,45.1,dict(x0=.84,y0=-.02,x1=.72,y1=.42,seed=21)),(59.0,59.16,dict(x0=.14,y0=-.02,x1=.28,y1=.30,seed=3)),(69.9,70.05,dict(x0=.80,y0=-.02,x1=.68,y1=.55,seed=9))):
        if a<=T<b: P['bolt']=dict(q,amt=1-.6*(T-a)/(b-a))
    s=max(.18*(T<1.0),.55*th(T,22.86,22.90)*(1-th(T,23.0,23.1)),.75*th(T,24.74,24.84)*(1-th(T,24.96,25.06)),.7*nach(T,42.05,.35),.45*th(T,53.30,53.45)*(1-th(T,53.62,53.72)),.50*th(T,58.8,59.0)*(1-th(T,60.3,60.5)),.55*th(T,60.6,60.9)*(1-th(T,61.3,61.42)),.9*th(T,67.10,67.2)*(1-th(T,67.40,67.45)),.6*nach(T,67.55,.5),.4*nach(T,71.56,.3),.20*th(T,73.6,74.3))
    if s>.04: x,y=schirm(i,Z['held'][i]+np.array((0,0,1.))); P['speed']=(min(.9,max(.1,x)),min(.9,max(.1,y)),s,int(T*15+.01),(.95,.90,.86) if T<67.4 else (.98,.97,.88))
    for a,n in SCHLAG:
        k=int(round((T-a)*30))
        if 0<=k<n: P['treffer']=1+k
    ww=max(th(T,31.98,32.20)*(1-th(T,32.24,32.55)),th(T,34.66,34.90)*(1-th(T,34.94,35.22)),.9*th(T,67.36,67.42)*(1-th(T,67.42,67.52))*0)
    return P,(1.03+sh[2],sh[0],sh[1]),dict(T=T,gw=gw,ueber=ue,see=z,wand=ww)
def himmel(h,w,cam,S):
    if S['see']:
        R,f=cam; Y=-(np.arange(h,dtype=np.float32)-h/2)/f; e=np.clip(Y+.2,0,1)[:,None,None]; return np.broadcast_to(hexv('#2f8a92')*(1-e)+hexv('#0d2c3c')*e,(h,w,3)).astype(np.float32).copy()
    return K.himmel(h,w,cam,S['T'],S['T'],S['gw'],1.,S['ueber'])
def wand(im,k,T):
    """Wasser schlaegt ueber die Linse: Flaechen mit Schaumkante, fuer die Fahrt ins Ungeheuer und heraus"""
    h,w=im.shape[:2]; N=post.noise_tile(); X,Y=np.meshgrid(np.arange(w,dtype=np.float32)/h,np.arange(h,dtype=np.float32)/h); g=lambda sx,sy,vx,vy: cv2.remap(N,((X*sx+T*vx)%1*1023).astype(np.float32),((Y*sy+T*vy)%1*1023).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    a=g(.55,.32,.10,-.9); b=g(1.3,.75,-.2,-1.6); r=np.hypot(X-w/h/2,Y-.5); q=(a-.5)*1.9+(b-.5)*.8+r*.55-.28; c=1.55*k-.75; m=c+q; an=post.sm(m,-.012,.012)[...,None]; t=np.clip(m/1.2+.5*(b-.45),0,1); fb=np.stack([np.interp(t,(0,.28,.30,.58,.60,1),[hexv(x)[j] for x in('#7fe6da','#4fd0c6','#2aa0a4','#1f8690','#14606e','#0f4c5c')]) for j in range(3)],-1); s=(post.sm(m,.012,.03)*(1-post.sm(m,.05,.085)))[...,None]; fb=fb*(1-s)+hexv('#f4fffc')*s; s2=(post.sm(np.abs(b-.5),.004,.016)); fb=fb*s2[...,None]+hexv('#a8f0e6')*(1-s2[...,None])
    o=im/255.*(1-an)+fb*an; return (np.clip(o,0,1)*255).astype(np.uint8)
def wischen(im,i,z,a):
    g=(970,1048,2020); i0,i1=max(0,i-1),min(NB-1,i+1)
    if any(i0<c<=i1 for c in(967,1048,2020)) or max(np.linalg.norm(Z['p'][i]-Z['p'][i0]),np.linalg.norm(Z['p'][i1]-Z['p'][i]))>3: return im
    return K.wischen(im,i,z,a)
_X=[None]
def extra():
    if _X[0] is None: _X[0]=dict(np.load(WD+'/m_extra.npz'))
    return _X[0]
def bodenschatten(im,i,z,a,T):
    """weicher Schatten dort, wo der Unterkiefer auf dem Boden liegt, damit das Ungeheuer nicht schwebt"""
    if see(T) or T>67.2: return im
    h,w=im.shape[:2]; q=2; E=extra(); R=Z['R'][i]; f=Z['f'][i]*h/q; hh,ww=h//q,w//q; zz=cv2.resize(np.where(a>.02,z,1e4),(ww,hh),interpolation=cv2.INTER_NEAREST).astype(np.float32); X,Y=np.meshgrid((np.arange(ww,dtype=np.float32)-ww/2)/f,-(np.arange(hh,dtype=np.float32)-hh/2)/f)
    W=(np.stack([X*zz,Y*zz,-zz],-1)@R.T.astype(np.float32))+Z['p'][i].astype(np.float32); y=W[...,1]; x=W[...,0]; ss=lambda v,lo,hi: (lambda t: t*t*(3-2*t))(np.clip((v-lo)/(hi-lo),0,1)); bo=3.1*ss(-y,15.5,19.8)*(1-.25*ss(np.abs(x),18,40))-7.*ss(y,37.5,43.); g=(zz<200)*(1-np.clip((np.abs(W[...,2]-bo)-.30)/.25,0,1))
    K_=E['kief'][i]; c=K_@np.array((0,-3.4,-.9,1.)); ho=max(0.,c[2]-float(3.1*ss(-c[1],15.5,19.8))); st=.86*math.exp(-ho/4.)
    if st<.03 or g.max()<.05: return im
    L=(np.stack([x-c[0],y-c[1]],-1))@np.linalg.inv(K_[:2,:2]).T; r=np.hypot(L[...,0]/3.1,L[...,1]/5.9); k=(1-post.sm(r,.50-.06*min(4,ho),1.12+.16*ho))*g*st
    k=cv2.resize(cv2.GaussianBlur(k.astype(np.float32),(0,0),1.0),(w,h),interpolation=cv2.INTER_LINEAR)[...,None]; return np.clip(im*(1-k*np.array((.72,.95,1.),np.float32)),0,255).astype(np.uint8)
def klingenspur(im,i,z,a,T):
    """helle Mondspur hinter der geworfenen Klinge"""
    if not 53.74<=T<=56.42: return im
    h,w=im.shape[:2]; E=extra(); TT=E['TT']; S=E['S'].copy(); c=np.array([np.interp(T,TT,S[:,2,k]) for k in range(3)]); S=S+(c-S[:,2:3])*.90; D=.30; J=[j for j in range(len(TT)) if T-D<=TT[j]<=T+1e-4]
    if len(J)<3: return im
    R,f,p=Z['R'][i],Z['f'][i]*h,Z['p'][i]; pr=lambda P: (lambda c: (w/2+f*c[0]/max(.2,-c[2]),h/2-f*c[1]/max(.2,-c[2]),-c[2]))((P-p)@R); m=np.zeros((h,w),np.float32); ra=np.zeros((h,w),np.float32); t8=np.zeros((h,w),np.uint8)
    for j0,j1 in zip(J[:-1],J[1:]):
        q=[pr(S[j0][0]),pr(S[j0][1]),pr(S[j1][1]),pr(S[j1][0])]; d=sum(x[2] for x in q)/4
        if min(x[2] for x in q)<.25: continue
        u=1-(T-TT[j1])/D; t8[:]=0; cv2.fillConvexPoly(t8,cv2.convexHull(np.int32([[x[0]*16,x[1]*16] for x in q])),255,cv2.LINE_AA,4); v=t8.astype(np.float32)/255*(u**1.3)*np.clip((np.where(a>.02,z,1e4)-d+.45)/.3,0,1); m=np.maximum(m,v)
        t8[:]=0; cv2.line(t8,*[tuple(int(c*16) for c in x[:2]) for x in(q[0],q[3])],255,max(2,int(h*.0022)),cv2.LINE_AA,4); ra=np.maximum(ra,t8.astype(np.float32)/255*(u**.7)*np.clip((np.where(a>.02,z,1e4)-d+.45)/.3,0,1))
    k=(1-.5*th(T,56.27,56.42)); m=cv2.GaussianBlur(m,(0,0),1.2); gl=cv2.GaussianBlur(np.maximum(m,ra),(0,0),h*.008); o=im.astype(np.float32)/255; al=(np.clip(.62*m+.95*ra,0,1)*k)[...,None]; o=o*(1-al)+np.array((1.,.95,.84),np.float32)*al+np.array((.62,.46,.34),np.float32)*(np.minimum(1,gl*1.5)*k)[...,None]; return (np.clip(o,0,1)*255).astype(np.uint8)
def do(i,out,res=(1080,1920),d=EX):
    b=f'{d}/{i:04d}'; J=json.load(open(b+'.json')); P,(zo,dx,dy),S=look(i); w,h=res; P['res']=res; tr=P.pop('treffer',0); post.sky_plate=lambda *a: None; post.sky_view=lambda _,h_,w_,cam,**k: himmel(h_,w_,cam,S)
    P['skyp']={}; P['korn1']=1; im=post.finish(b+'.exr',WD,(np.array(J['R']),J['f']),np.array(J['p']),P,S['T']); _,a,z,_,_=post.read_exr(b+'.exr'); im=klingenspur(wischen(bodenschatten(im,i,z,a,S['T']),i,z,a),i,z,a,S['T'])
    M=np.float32([[zo,0,w/2*(1-zo)+dx*w],[0,zo,h/2*(1-zo)+dy*h]]); im=cv2.warpAffine(im,M,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if S['wand']>.01: im=wand(im,S['wand'],S['T'])
    if tr: im=K.schlagbild(im,tr)
    if out: cv2.imwrite(out,im,[cv2.IMWRITE_JPEG_QUALITY,96])
    return im
if __name__=='__main__':
    m=sys.argv[1]; cv2.setNumThreads(2)
    if m=='test':
        g=[int(round(float(x)*30)) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else sorted(int(f[:4]) for f in os.listdir(EX+'/t') if f.endswith('.json')); R=[]; q=(450,800)
        for i in g: r=do(i,None,q,EX+'/t'); [cv2.putText(r,f'{i/30:.2f}',(6,20),0,.6,c,t) for c,t in(((0,0,0),4),((255,255,255),1))]; R.append(r)
        k=min(5,len(R)); R+=[np.zeros_like(R[0])]*((-len(R))%k); cv2.imwrite(sys.argv[2],np.vstack([np.hstack(R[j:j+k]) for j in range(0,len(R),k)]),[1,92])
    if m=='fein': [do(int(round(float(x)*30)),f'{WD}/out/m_fein_{x}.jpg',(1080,1920),EX+'/g') for x in sys.argv[2].split(',')]
    if m=='alle':
        k,n=int(sys.argv[2]),int(sys.argv[3])
        for i in range(k,NB,n):
            if os.path.exists(f'{EX}/{i:04d}.json') and not os.path.exists(f'{FR}/{i:04d}.jpg'): do(i,f'{FR}/{i:04d}.jpg')
