import numpy as np, cv2
from skygen import sm, ramp, hexv
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/tex/'
rs=np.random.RandomState(4)
def tn(N,c):
    g=rs.rand(c,c).astype(np.float32); p=np.pad(g,2,mode='wrap'); q=N//c if N%c==0 else None
    X=(np.arange(N,dtype=np.float32)+0.5)/N*c+1.5; X,Y=np.meshgrid(X,X); return cv2.remap(p,X,Y,cv2.INTER_CUBIC)
def tf(N,c,o=6,p=0.5):
    a=1;t=0;s=0
    for i in range(o):
        if c*2**i>N//2: break
        s=s+a*tn(N,c*2**i); t+=a; a*=p
    return s/t
def wrapmap(im,dx,dy):
    N=im.shape[0]; X,Y=np.meshgrid(np.arange(N,dtype=np.float32),np.arange(N,dtype=np.float32)); return cv2.remap(im,(X+dx)%N,(Y+dy)%N,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
N=4096   # 14 m Kachel
a=tf(N,5,7,0.55); w1=tf(N,4,4); w2=tf(N,6,4); Y=np.arange(N,dtype=np.float32)[:,None].repeat(N,1)/N
rip=np.sin(2*np.pi*(Y*46+(w1-0.5)*9))*0.5+0.5; fine=tf(N,40,6,0.6); mask=sm(w2,0.40,0.62)
h=rip**1.6*0.55*mask+fine*0.75+a*1.0
# Risse: Voronoi-Kanten auf Torus
pts=rs.rand(420,2)*1024; P=np.concatenate([pts+np.array([i,j])*1024 for i in (-1,0,1) for j in (-1,0,1)]); from scipy.spatial import cKDTree
X2,Y2=np.meshgrid(np.arange(1024),np.arange(1024)); wa=cv2.resize(w1,(1024,1024)); wb=cv2.resize(fine,(1024,1024)); Q=np.stack([X2+(wa-0.5)*60+(wb-0.5)*34,Y2+(wb-0.5)*50],-1).reshape(-1,2); d,_=cKDTree(P).query(Q,k=2); e=(d[:,1]-d[:,0]).reshape(1024,1024).astype(np.float32); e=cv2.resize(e,(N,N),interpolation=cv2.INTER_CUBIC)
crack=(1-sm(e,0.5,2.2))*sm(a,0.56,0.46); h-=crack*0.35
sand,wet,deep=hexv('#77707a'),hexv('#323f52'),hexv('#16172b')
c=np.zeros((N,N,3),np.float32)+sand; c=c*(1-0.32*sm(fine,0.56,0.62)[...,None]); c=c*(1-sm(a,0.51,0.585)[...,None])+wet*sm(a,0.51,0.585)[...,None]; c=c*(1-0.85*crack[...,None])+deep*0.85*crack[...,None]
sp=(rs.rand(N//2,N//2)>0.9994).astype(np.float32); sp=cv2.GaussianBlur(cv2.resize(sp,(N,N)),(0,0),2.2); sp=np.clip(sp/sp.max()*1.6,0,1)[...,None]; c=c*(1-sp)+hexv('#cfc4b4')*sp
pool=sm(a,0.635,0.642); c=c*(1-pool[...,None])+hexv('#7fb0b0')*pool[...,None]; edge=sm(a,0.622,0.635)*(1-pool); c=c*(1-0.6*edge[...,None]); h=h*(1-pool)+pool*h.mean()
gx=(np.roll(h,-2,1)-np.roll(h,2,1)); gy=(np.roll(h,-2,0)-np.roll(h,2,0)); S=N/14/4*0.055; nx,ny=-gx*S*2.0,-gy*S*2.0; l=np.sqrt(nx**2+ny**2+1); n=np.stack([1/l,ny/l,nx/l],-1)   # B,G,R ; Bild-y zeigt nach +v wenn gespiegelt
cv2.imwrite(W+'boden.png',(np.clip(c,0,1)*255).astype(np.uint8)); cv2.imwrite(W+'boden_n.png',((n*0.5+0.5)*255).astype(np.uint8))
