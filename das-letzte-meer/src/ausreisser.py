"""sucht einzelne Bilder, die aus der Bewegung springen:  ausreisser.py ordner von bis [blatt.jpg]
Mass: naechstes und voriges Bild werden per Bewegungsfeld auf die Mitte gezogen; was im mittleren Bild von beiden abweicht, zaehlt."""
import cv2,numpy as np,os,sys
o,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); cv2.setNumThreads(1); P=lambda i:f'{o}/{i:04d}.jpg'; C={}
def g(i):
    if i not in C: C[i]=cv2.resize(cv2.imread(P(i)),(270,480),interpolation=cv2.INTER_AREA)
    for k in [k for k in C if k<i-3]: del C[k]
    return C[i]
fl=cv2.DISOpticalFlow_create(1); X,Y=np.meshgrid(np.arange(270,dtype=np.float32),np.arange(480,dtype=np.float32)); R=[]
for i in range(a+1,b):
    if not all(os.path.exists(P(k)) for k in(i-1,i,i+1)): continue
    p,c,n=g(i-1),g(i),g(i+1); G=[cv2.cvtColor(x,6) for x in(p,c,n)]; w=[]
    for q,im in((0,p),(2,n)): f=fl.calc(G[1],G[q],None); w.append(np.abs(cv2.remap(im,X+f[...,0],Y+f[...,1],1,borderMode=1).astype(int)-c).mean(-1))
    d=cv2.GaussianBlur(np.minimum(*w).astype(np.float32),(0,0),3); R.append((i,(d>20).mean()*100))
R=np.array(R); v=R[:,1]; m=np.array([np.median(v[max(0,k-8):k+9]) for k in range(len(v))]); s=v-m; k=np.argsort(-s)[:8]
print(len(R),'Bilder, Median %.2f%%'%np.median(v)); print([(int(R[j,0]),round(float(v[j]),1),round(float(m[j]),1)) for j in k])
if len(sys.argv)>4: cv2.imwrite(sys.argv[4],np.hstack([np.vstack([cv2.resize(cv2.imread(P(int(R[j,0])+e)),(270,480),interpolation=3) for e in(-1,0,1)]) for j in k[:7]]),[1,88])
