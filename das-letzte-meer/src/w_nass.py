"""Wasser und Staub, weich gemalt mit Tiefe (fuer w_post.py): Staub/Gischt als ausfransende Wolken, Guss und Fontaene aus vielen Tropfen, die zu einer Flaeche mit zerrissenem Rand verschmelzen"""
import os,math,numpy as np,cv2
WD=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FX=dict(np.load(WD+'/w_fx.npz')); h=lambda T: float(np.interp(T,FX['T'],FX['tau']))
WEICH=((10.,13.),(24.,27.),(37.,60.2)); weich=lambda T: any(a<=T<b for a,b in WEICH)
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
bgr=lambda c: np.array([int(c[i:i+2],16)/255 for i in(5,3,1)],np.float32)
def _rausch(n,seed,ok=5,k0=3):
    r=np.random.RandomState(seed); g=np.zeros((n,n),np.float32); s=0
    for o in range(ok): k=k0*2**o; g+=cv2.resize(r.rand(k,k).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)*.55**o; s+=.55**o
    return g/s
TEX=[(_rausch(192,i),_rausch(192,i+50,4,4)) for i in range(10)]; _q=(np.arange(192)+.5)/96-1; QX,QY=np.meshgrid(_q,_q); QR=np.hypot(QX,QY).astype(np.float32)
STAUB=(bgr('#4c4d72'),bgr('#8f8eb2'),bgr('#bdbbd6')); GISCHT=(bgr('#5f9fd0'),bgr('#a9d8f2'),bgr('#f2fcff'))
class Blick:
    def __init__(s,cam,p,hh,ww,z,a): s.R,s.f=np.asarray(cam[0]),cam[1]; s.p=p; s.h,s.w=hh,ww; s.zz=cv2.resize(np.where(a>.02,z,1e4).astype(np.float32),(ww,hh),interpolation=cv2.INTER_NEAREST)
    def pr(s,W): c=(np.asarray(W,float)-s.p)@s.R; d=-c[...,2]; k=np.maximum(d,.05); return s.w/2+s.f*c[...,0]/k,s.h/2-s.f*c[...,1]/k,d
def wolken(im,B,E,t,T,far,dicht,gr=1.,hoch=(9.,10.)):
    """E: Ereignisse wie in Strom (Beginn, Ort, Schwung, Groesse, Dauer)"""
    u=(t-E[:,0])/E[:,8]; i=np.where((u>=0)&(u<1))[0]
    if not len(i): return im
    e=E[i]; u=u[i]; al=t-e[:,0]; P=e[:,1:4]+e[:,4:7]*((1-np.exp(-3.2*al))/3.2)[:,None]; P[:,2]+=.5*(-.6 if hoch[0]<9 else -2.)*al**2; P[:,2]=np.maximum(P[:,2],.03); g=e[:,7]*gr*np.minimum(1,al/.07+.25)**.5*(.60+.95*u**.6); x,y,d=B.pr(P); o=np.argsort(-d); A=np.zeros(im.shape[:2],np.float32); C=np.zeros(im.shape,np.float32)
    for k in o:
        r=B.f*g[k]*1.35/max(d[k],.05)
        if d[k]<.35 or r<1.5 or r>B.h*.45 or x[k]<-r or x[k]>B.w+r or y[k]<-r or y[k]>B.h+r: continue
        x0,y0,x1,y1=int(max(0,x[k]-r)),int(max(0,y[k]-r)),int(min(B.w,x[k]+r)),int(min(B.h,y[k]+r))
        if x1-x0<2 or y1-y0<2: continue
        na,nb=TEX[int(i[k])%10]; M=np.float32([[96/r,0,(x0+.5-x[k])*96/r+96],[0,96/r,(y0+.5-y[k])*96/r+96]]); z_=(x1-x0,y1-y0); fl=cv2.WARP_INVERSE_MAP|cv2.INTER_LINEAR; form=np.clip(1-QR,0,1)*1.25+(na-.5)*1.5*(.55+.6*u[k])-.62*u[k]-.10
        a=cv2.warpAffine(sm(form,.02,.50)*sm(1-QR,0,.22),M,z_,flags=fl); li=cv2.warpAffine(np.clip(-QY*.55+(nb-.5)*1.5,-1,1),M,z_,flags=fl); zz=B.zz[y0:y1,x0:x1]; a=a*np.clip((zz-d[k]+g[k]*.45)/(g[k]*.9),0,1)*float(min(1,al[k]/.05+.2)*(1-u[k])**.7*dicht*(1-sm(P[k,2],*hoch))*sm(d[k],.35,1.1))
        m,l=sm(li,-.22,-.02)[...,None],sm(li,.20,.42)[...,None]; c=far[0]*(1-m)+far[1]*m; c=c*(1-l)+far[2]*l; q=a[...,None]; C[y0:y1,x0:x1]=C[y0:y1,x0:x1]*(1-q)+c*q; A[y0:y1,x0:x1]=A[y0:y1,x0:x1]*(1-a)+a
    if A.max()<.01: return im
    k=(np.minimum(A,.80)/np.maximum(A,1e-4))[...,None]; return np.clip(im.astype(np.float32)*(1-A[...,None]*k)+C*k*255,0,255).astype(np.uint8)
def staub(im,B,t,T):
    E=FX['st'].copy(); m=(E[:,0]>h(11.3))&(E[:,0]<h(12.4)); E[m&(E[:,7]>.2),7]*=.62; im=wolken(im,B,E[m],t,T,STAUB,.55,.85,(.45,.85)); im=wolken(im,B,E[~m],t,T,STAUB,.62,.95)
    return wolken(im,B,FX['gi'],t,T,GISCHT,.55,.75)
def fluss(im,B,P,r,w=1.,tief=.12,far=('#0f4a8c','#2f95d8','#8fe0f8','#f6feff'),stufen=(.30,.42,1.05,1.9)):
    """Punkte (n,3) mit Halbmesser r verschmelzen zu einer Wasserflaeche"""
    q=2; hh,ww=B.h//q,B.w//q; x,y,d=B.pr(P); x,y=x/q,y/q; r=np.broadcast_to(r,d.shape); w=np.broadcast_to(w,d.shape); m=(d>.25)&(x>-60)&(x<ww+60)&(y>-60)&(y<hh+60); x,y,d,r,w=x[m],y[m],d[m],r[m],w[m]
    if not len(x): return im
    xi,yi=np.clip((x*q).astype(int),0,B.w-1),np.clip((y*q).astype(int),0,B.h-1); k=B.zz[yi,xi]>d-tief; x,y,d,r,w=x[k],y[k],d[k],r[k],w[k]; s=np.clip(B.f/q*r/np.maximum(d,.25)*.62,.55,70.); D=np.zeros((hh,ww),np.float32); b=np.round(np.log(s/.55)/math.log(1.45)).astype(int); R_=70
    for j in np.unique(b):
        i=b==j; sg=.55*1.45**j; G=np.zeros((hh+2*R_,ww+2*R_),np.float32); np.add.at(G,(np.clip(y[i]+R_,0,hh+2*R_-1).astype(int),np.clip(x[i]+R_,0,ww+2*R_-1).astype(int)),w[i]); v=max(1,int(sg/4))
        if v>1: H_=cv2.resize(G,((ww+2*R_)//v,(hh+2*R_)//v),interpolation=cv2.INTER_AREA); H_=cv2.GaussianBlur(H_,(0,0),sg/v); G=cv2.resize(H_,(ww+2*R_,hh+2*R_),interpolation=cv2.INTER_LINEAR)
        else: G=cv2.GaussianBlur(G,(0,0),sg)
        D+=G[R_:-R_,R_:-R_]*(2*math.pi*sg*sg)
    D=cv2.resize(D,(B.w,B.h),interpolation=cv2.INTER_CUBIC); g=np.hypot(cv2.Sobel(D,cv2.CV_32F,1,0,scale=.125),cv2.Sobel(D,cv2.CV_32F,0,1,scale=.125))*1.+1e-3; o=im.astype(np.float32)/255
    for c,st in zip(far,stufen): a=np.clip((D-st)/g+.5,0,1)[...,None]; o=o*(1-a)+bgr(c)*a
    return np.clip(o*255,0,255).astype(np.uint8)
# ---------------------------------------------------------------- Fontaene
DT=.0022
def fontaene(im,B,t,T):
    """siebzig Straehnen in sieben Strahlen; laeuft in Filmzeit, damit der Strahl beim Durchbruch schon am Dach ist"""
    t0=51.19; t=T
    if t<t0 or T>54.9: return im
    BL=FX['bl']; n0=int(t0/DT)+1; n1=int(min(t,54.5)/DT); n=np.arange(max(n0,n1-int(1.75/DT)),n1+1); n=np.repeat(n,7); q=XZ[(n*7+np.tile(np.arange(7),len(n)//7))%200003]; e=n*DT+q[:,7]*DT; a=t-e; f=np.maximum(0,e-t0); aus=1-.85*sm(e,52.9,54.5)
    l=(q[:,0]*70).astype(int); z=XZ[l]; j=l%7; wi=np.array((0,0,.9,2.1,3.2,4.3,5.5))[j]; ne=np.array((0,.05,.27,.20,.30,.23,.28))[j]+.03*np.sin(e*19+j*2.1); wi=wi+.4*np.sin(e*7+j)
    v=16.*aus*np.array((1.,.97,.78,.90,.70,.86,.76))[j]*(.86+.28*z[:,1])*(1+.06*np.sin(e*29+l*1.7))
    di=np.stack([np.sin(ne)*np.cos(wi),np.sin(ne)*np.sin(wi),np.cos(ne)],-1)+(z[:,2:5]-.5)*np.array((.20,.20,.05))+(q[:,2:5]-.5)*.035; P=BL+di*(v*a)[:,None]; P[:,2]-=.5*9.81*a*a; P[:,:2]+=(z[:,5:7]-.5)*.34
    al=np.minimum(a,1.1); gr=q[:,1]**4; r=((.030+.045*z[:,1])*(1.15+.75*al)+gr*.15*al)*(.45+.55*aus); luecke=np.sin(e*(17+14*z[:,2])+l*2.4)>-.86-.5*(a<.12)+.62*al; k=(P[:,2]>.05)&(luecke|(q[:,6]<.16)); w=.66*(1-.22*al)
    nah=float(sm(T,52.55,52.85))   # einzelne Tropfen dicht vor der Kamera bleiben klein und hell, keine grossen Scheiben
    if nah>0: d=np.maximum(B.pr(P)[2],.25); r=np.minimum(r,(40.*(1-nah)+5.*nah)*2*d/(B.f*.62)); w=w*(1+.9*nah)
    return fluss(im,B,P[k],r[k],w[k],tief=.25,stufen=(.30,.46,1.25,2.9))
XZ=np.random.RandomState(3).rand(200003,8).astype(np.float32)
# ---------------------------------------------------------------- Guss auf die Haut
def guss(im,B,J,T):
    g=J.get('guss')
    if not g: return im
    K=np.array(g['K']); n=np.array(g['n']); an=g['an']; rs=np.random.RandomState(11); L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(K,axis=0),axis=1))]
    if L[-1]<.02: return im
    s=np.arange(0,L[-1],.004); C=np.stack([np.interp(s,L,K[:,i]) for i in range(3)],-1); u=s/L[-1]*g['u']; P=[];R=[];W=[]; sei=np.array(B.R[:,0])
    for k,(o,br) in enumerate(((0,1.),(.45,.55),(-.5,.5),(.8,.25),(-.85,.25))):            # mehrere Straehnen, unten schmaler
        b=.070*(1-.62*u); q=C+sei[None]*(o*b+.012*np.sin(s*26-T*34+k*2)*u)[:,None]; P.append(q); ra=b*.50*br**.5*(1+.22*np.sin(s*41-T*55+k))*an**.5+.004; R.append(ra); W.append((.95*br**.6)*.004/(1.55*ra)*(1+.45*np.sin(s*37-T*47+k*1.9)))
    M_=np.array(J['eimer']); w_=np.linspace(0,2*np.pi,72,endpoint=False); Ra=np.stack([np.cos(w_)*.143,np.sin(w_)*.143,0*w_+.268,0*w_+1],-1)@M_[:3].T; i0=int(np.argmin(Ra[:,2])); ach=M_[:3,2]      # Wasser quillt ueber den ganzen unteren Rand und laeuft in den Strahl
    for k in range(-11,12):
        p0=Ra[(i0+k)%72]; fb=1-(abs(k)/12)**2; zi=np.array([np.interp(min(L[-1],.13+.05*fb),L,K[:,i]) for i in range(3)]); v=np.linspace(0,1,40)[:,None]; q=(1-v)**2*(p0-ach*.05)+2*v*(1-v)*(p0+ach*.045)+v*v*zi; l_=np.linalg.norm(np.diff(q,axis=0),axis=1).sum()/40; ra=np.full(40,(.016+.010*fb)*an**.5+.002); P.append(q); R.append(ra); W.append(np.full(40,.55)*l_/(1.55*ra)*(1+.35*np.sin(T*37+k*1.3)))
    if g['u']>=1:
        H=np.array(g['haut']); M=np.r_[0,np.cumsum(np.linalg.norm(np.diff(H,axis=0),axis=1))]; lauf=min(1.,(T-46.98)/1.1)
        for k,(o,l,br) in enumerate(((0.,1.,1.),(.07,.75,.7),(-.08,.85,.75),(.15,.5,.5),(-.16,.42,.5))):
            s2=np.arange(0,M[-1]*l*max(.02,lauf),.004); q=np.stack([np.interp(s2,M,H[:,i]) for i in range(3)],-1); v=s2/M[-1]; q=q+np.array((1.,0,0))*(o*np.minimum(1,v*7)**.6+.018*np.sin(s2*15+k*2.3))[:,None]+n*.015; P.append(q); ra=(.032*br*(1-.72*v/l)+.008)*(1+.3*np.sin(s2*33-T*13+k))*an**.5+.003; R.append(ra); W.append(.95*.004/(1.55*ra)*(1+.4*np.sin(s2*29-T*17+k)))
        A0=np.arange(int((T-.5)*420),int(T*420)); A0=A0[A0>46.97*420]; q=rs.rand(4001,6)[A0%4001]; a=T-A0/420-q[:,5]*.002; f=(q[:,0]-.5)*2.6; v=n[None]*(.35+1.1*q[:,1:2])+np.stack([f,np.zeros_like(f),.5+1.9*q[:,2]],-1); p=C[-1]+v*a[:,None]; p[:,2]-=4.9*a*a; P.append(p); R.append((.007+.020*q[:,3]**2)*(1-.5*a/.5)*an); W.append(np.full(len(a),1.)); z=np.linspace(0,2*np.pi,40); ri=.085+.018*np.sin(z*5+T*31); P.append(C[-1]+n*.03+np.stack([np.cos(z)*ri*1.2,0*z,np.sin(z)*ri*.8],-1)); R.append(np.full(40,.018*an)); W.append(np.full(40,.22))
    return fluss(im,B,np.concatenate(P),np.concatenate(R),np.concatenate(W),tief=.16,stufen=(.30,.42,1.10,2.5))
# ---------------------------------------------------------------- Regen faellt in den Eimer
def eimer(im,B,J,T):
    an=float(sm(T,55.4,55.9)*(1-sm(T,58.5,58.9)))
    if an<.02 or not J.get('eimer'): return im
    M=np.array(J['eimer']); rs=np.random.RandomState(21); S=rs.rand(18,4); zw=.03+.235*J['voll']; u=(T/.30+S[:,2]); n=np.floor(u); u=u-n; r=.115*np.sqrt((S[:,0]+n*.618)%1); w=6.283*((S[:,1]+n*.381)%1); o=np.zeros((B.h,B.w),np.float32); F=8
    for j in range(18):
        p=M@np.array((math.cos(w[j])*r[j],math.sin(w[j])*r[j],zw,1.)); x,y,d=B.pr(p[:3]); 
        if d<.3 or not(3<x<B.w-3 and 3<y<B.h-3): continue
        X,Y=int(x),int(y); frei=B.zz[Y,X]>d-.05
        if frei: R=B.f*(.006+.030*u[j])/d; cv2.ellipse(o,(int(x*F),int(y*F)),(int(R*F),int(R*F*max(.25,abs(B.R[2,2])))),0,0,360,float(.95*(1-u[j])),max(1,int(B.f*.0022/d)),cv2.LINE_AA,3)
        for hz in(0,.45):                                                         # Tropfen auf dem Weg hinein
            v=(u[j]+hz)%1; q=p[:3]+np.array((0,0,2.2*(1-v))); a,b=B.pr(q),B.pr(q+np.array((0,0,.16)))
            if B.zz[int(np.clip(a[1],0,B.h-1)),int(np.clip(a[0],0,B.w-1))]>d-.10: cv2.line(o,(int(a[0]*F),int(a[1]*F)),(int(b[0]*F),int(b[1]*F)),.75,max(1,int(B.f*.0026/d)),cv2.LINE_AA,3)
    o=(o*an)[...,None]; return np.clip(im*(1-o)+np.array((255.,246.,225.),np.float32)*o,0,255).astype(np.uint8)
def nass(im,z,a,cam,p,J,T):
    if not weich(T): return im
    B=Blick(cam,p,*im.shape[:2],z,a); t=J['tau']; im=staub(im,B,t,T); im=fontaene(im,B,t,T); im=guss(im,B,J,T); return eimer(im,B,J,T)
