# Nachbearbeitung wie engine.js: nach.py <ordner bild> <ordner kennung> <aus> <nr...>
import numpy as np,cv2,OpenEXR,sys,glob
def exr(p,k=None):
    with OpenEXR.File(p) as f:
        c=f.channels(); return {n:np.asarray(x.pixels).astype(np.float32) for n,x in c.items()}
def farbe(p):
    c=exr(p); k=list(c); return c[k[0]][...,:3] if c[k[0]].ndim==3 else np.dstack([c['R'],c['G'],c['B']])
def ss(a,b,x): x=np.clip((x-a)/(b-a),0,1); return x*x*(3-2*x)
def kanten(idc,nrm,z,thick,far):
    h,w=z.shape; W=w/720; z=np.where(z<=0,1e4,z); f=thick*np.clip(9/(z+2),.42,1.25)*W*.9; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); leer=(idc[...,1]<.01)&(z<9e3); e=np.zeros((h,w),np.float32); zm=z
    for dx,dy in((1,0),(0,1),(.7,.7),(.7,-.7)):
        h_=lambda A,s: cv2.remap(A,xx+s*dx*f,yy+s*dy*f,cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
        za,zb=h_(z,1),h_(z,-1); zn=np.minimum(z,np.minimum(za,zb)); d=ss(.05,.13,np.abs(za+zb-2*z)/zn)
        ia,ib=h_(idc,1),h_(idc,-1); i=((np.abs(ia-idc).max(2)>.003)|(np.abs(ib-idc).max(2)>.003))*.95
        n=ss(.45,.8,np.linalg.norm(h_(nrm,1)[...,:2]-h_(nrm,-1)[...,:2],axis=2))*.8
        q=np.maximum(np.maximum(d,i),n); q[leer|(h_(leer.astype(np.uint8),1)>0)|(h_(leer.astype(np.uint8),-1)>0)]=0; e=np.maximum(e,q)
    return e*(1-ss(far*.35,far,zm))
def fertig(a,e,L):
    h,w=a.shape[:2]; 
    e=cv2.resize(e,(w,h),interpolation=cv2.INTER_AREA)[...,None]; ink=np.array(L['ink'],np.float32); l=a.max(2,keepdims=True); hell=np.minimum(a,6)*ss(L['thr'],L['thr']+.6,l); b=cv2.GaussianBlur(hell,(0,0),14*w/720)
    a=a*(1-np.clip(e,0,1)*L['line'])+ink*np.clip(e,0,1)*L['line']+b*L['bloom']; a=a*L['expo']; a=np.where(a>=.75,1-.25*np.exp(-(np.minimum(a,20)-.75)*1.6),a); a=np.clip(a,0,1); a=np.where(a>.0031308,1.055*a**(1/2.4)-.055,12.92*a)
    l=(a*np.array([.3,.59,.11],np.float32)).sum(2,keepdims=True); a=l+(a-l)*L['sat']; a=(a-.5)*L['con']+.5+np.array(L['lift'],np.float32)*(1-l); y,x=np.mgrid[0:h,0:w]; r=np.hypot(((x+.5)/w-.5)*.9,(y+.5)/h-.5); a=np.clip(a*(1-L['vig']*ss(.35,.85,r))[...,None],0,1).astype(np.float32)
    g=cv2.GaussianBlur(a,(3,3),0); return np.clip(a+np.clip((a-g)*L['k'],-.12,.12),0,1)
GARTEN=dict(ink=(.0030,.0018,.0052),thr=1.6,line=.66,bloom=.5,thick=1.2,sat=1.14,con=1.07,lift=(0,.004,.03),vig=.22,expo=1.0,k=.42,far=130)
def bild(farb,ken,aov,i,L,ref=None):
    a=farbe(f'{farb}/f{i}.exr'); idc=farbe(f'{ken}/f{i}.exr'); N=exr(f'{aov}/f{i}_normal.exr'); Z=exr(f'{aov}/f{i}_depth.exr')
    n=next(iter(N.values())) if len(N)==1 else np.dstack([N[k] for k in N][:3]); z=next(iter(Z.values())); z=z if z.ndim==2 else z[...,0]
    if 'R' in L: n=n@np.array(L['R'],np.float32)
    al=farbe(f'{aov}/f{i}_albedo.exr'); m=((idc.max(2)<2e-3)&(z>0)&(z<900)).astype(np.float32)[...,None]; g=(a.shape[1],a.shape[0]); mk=cv2.resize(m,g,interpolation=cv2.INTER_AREA)[...,None]; a=a*(1-mk)+cv2.resize(al*m*L.get('hell',1.7),g,interpolation=cv2.INTER_AREA)
    return fertig(a,kanten(idc,n,z,L['thick'],L['far']),L)
if __name__=='__main__':
    im=bild(sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),GARTEN); cv2.imwrite(sys.argv[5],(im[...,::-1]*255+.5).astype(np.uint8))
