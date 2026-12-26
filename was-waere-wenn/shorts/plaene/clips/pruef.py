import sys,json,cv2,numpy as np
F=sys.argv[1]; E=json.load(open(f'E{F}.json')); A={}
for l in open(f'A{F}.txt'):
    q=l.split()
    if q: A[int(q[0])]=(q[1],[float(v) for v in q[2:]])
fehlt=[n for n in range(len(E)) if n not in A]; print('fehlende Nummern:',fehlt[:40])
nur=[int(v) for v in sys.argv[2:]] or sorted(A)
W={}
for n in nur:
    s,e=E[n]; W.setdefault(round((s+.05+(e-s)*.1)*30),[]).append((n,0)); W.setdefault(round(max(s,e-.1)*30),[]).append((n,1))
def aus(f,x,b):
    h,w=f.shape[:2]; bw=b*w; a=int(min(max(x*w-bw/2,0),w-bw)); return f[:,a:a+int(bw)]
def bild(f,m,v,u):
    R=np.full((236,160,3),60,np.uint8)
    if m=='s' or m=='f': R[:]=cv2.resize(aus(f,v[u] if m=='f' else v[0],.382),(160,236),interpolation=cv2.INTER_AREA)
    elif m=='w': R[22:182]=cv2.resize(aus(f,v[0],.5625),(160,160),interpolation=cv2.INTER_AREA)
    elif m=='g': R[31:151]=cv2.resize(aus(f,v[0],.75),(160,120),interpolation=cv2.INTER_AREA)
    elif m=='z':
        g=f[:int(f.shape[0]*.86)]
        for k in(0,1): R[k*118:k*118+118]=cv2.resize(aus(g,v[k],.656),(160,118),interpolation=cv2.INTER_AREA)
    return R
cv2.setNumThreads(1); c=cv2.VideoCapture(f'f{F}.mp4'); G={}
lo=min(W)
if lo>600: c.set(cv2.CAP_PROP_POS_FRAMES,lo); k0=lo
else: k0=0
if len(nur)<60:
    for k in sorted(W):
        c.set(cv2.CAP_PROP_POS_FRAMES,k); f=c.read()[1]; f=cv2.resize(f,(960,540),interpolation=cv2.INTER_AREA)
        for n,u in W[k]: G[(n,u)]=bild(f,*A[n],u)
else:
    for k in range(k0,max(W)+1):
        if not c.grab(): break
        if k in W:
            f=cv2.resize(c.retrieve()[1],(960,540),interpolation=cv2.INTER_AREA)
            for n,u in W[k]: G[(n,u)]=bild(f,*A[n],u)
B=[]
for n in nur:
    a=G[(n,0)]; z=np.hstack([a,G.get((n,1),a)]); cv2.rectangle(z,(0,0),(70,18),(0,0,0),-1); cv2.putText(z,f'#{n}{A[n][0]}',(3,14),0,.5,(0,255,255),1); z[:,-3:]=(0,0,255); z[-3:]=(0,0,255); B.append(z)
while len(B)%6: B.append(np.zeros((236,320,3),np.uint8))
R=[np.hstack(B[k:k+6]) for k in range(0,len(B),6)]
for k in range(0,len(R),8):
    p=f'pr{F}_nach.jpg' if len(sys.argv)>2 and k==0 else f'pr{F}_{k//8:02d}.jpg'; cv2.imwrite(p,np.vstack(R[k:k+8]),[1,85]); print(p)
