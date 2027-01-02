"""vergleicht die ersten Bilder nach jedem Programmstart mit ihren Nachbarn (Bewegung herausgerechnet)"""
import cv2,numpy as np,os,re,sys
o='../fr_m'; E=[]; A=[]
for f in sys.argv[1:]:
    neu=False
    for z in open(f,errors='ignore'):
        if z.startswith('BAU'): neu=True
        m=re.match(r'R (\d+) T',z)
        if m: (E if neu else A).append(int(m[1])); neu=False
fl=cv2.DISOpticalFlow_create(1); X,Y=np.meshgrid(np.arange(270,dtype=np.float32),np.arange(480,dtype=np.float32)); g=lambda i:cv2.resize(cv2.imread(f'{o}/{i:04d}.jpg',cv2.IMREAD_REDUCED_COLOR_2),(270,480),interpolation=cv2.INTER_AREA)
def mess(i):
    if not all(os.path.exists(f'{o}/{k:04d}.jpg') for k in(i-1,i,i+1)): return None
    c=g(i); G=cv2.cvtColor(c,6); D=[]
    for k in(i-1,i+1): n=g(k); f=fl.calc(G,cv2.cvtColor(n,6),None); D.append(cv2.GaussianBlur(c.astype(np.float32)-cv2.remap(n,X+f[...,0],Y+f[...,1],1,borderMode=1),(0,0),5).mean(-1))
    d=np.where(np.sign(D[0])==np.sign(D[1]),np.sign(D[0])*np.minimum(abs(D[0]),abs(D[1])),0); return float(d.mean()),float((d<-8).mean()*100),float((d>8).mean()*100)
r=[(i,mess(i)) for i in E]; r=[(i,m) for i,m in r if m]; z=[mess(i) for i in A[::max(1,len(A)//60)]]; z=[m for m in z if m]
print('Starts',len(E),'messbar',len(r)); print('andere Bilder  Mittel %.2f  dunkler %.1f%%  heller %.1f%%'%tuple(np.mean(np.abs(z),0)))
for i,m in r: print(i,'%.2f dunkler %.1f%% heller %.1f%%'%m, '<<<' if m[1]>8 or abs(m[0])>1.5 else '')
